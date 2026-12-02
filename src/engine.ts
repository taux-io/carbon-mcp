/**
 * 計算引擎。純函式：不碰資料庫、不碰網路。MCP 工具與 REST API 都只呼叫這裡。
 *
 * 原則：
 * - 係數只來自呼叫端傳進來的 StoredFactor（也就是資料庫），這裡沒有任何寫死的係數。
 * - 算不了就回錯誤，說清楚缺什麼，不猜。
 * - 乘法用精確十進位，回傳精確乘積；不四捨五入，也不宣稱比來源更高的精度（有效位數另外回報）。
 */
import Big from "big.js";

import { GWP_AR5, REFRIGERATION_EQUIPMENT, TJ_PER_KCAL, type RefrigerationEquipment } from "./data/reviewed";
import type { CarbonFeeRate, CarbonFeeRegulation, Gas, StoredFactor } from "./types";
import { convert, resolveUnit, UnitError } from "./units";

export const DISCLAIMER =
  "非官方服務的計算結果，僅供參考；不構成碳盤查認證、第三方查證或法定合規保證。係數為政府公開資料，數值與適用範圍請以官方來源為準。";

export type CalcErrorCode =
  | "invalid_quantity"
  | "unknown_unit"
  | "ambiguous_unit"
  | "incompatible_unit"
  | "year_mismatch"
  | "factor_not_effective"
  | "not_calculable"
  | "missing_heating_value"
  | "invalid_heating_value"
  | "missing_refrigerant_basis"
  | "invalid_leak_rate"
  | "factor_not_found";

export interface CalcError {
  ok: false;
  error: { code: CalcErrorCode; message: string; details?: Record<string, unknown> };
}

export interface HeatingValue {
  /** 低位熱值，十進位字串或數字。 */
  value: string | number;
  /** 例如 "kcal/L"、"kcal/kg"、"kcal/m3"。 */
  unit: string;
}

export interface CalcInput {
  quantity: string | number;
  quantity_unit: string;
  /** 活動發生的年度。有給就必須與係數的適用年度相符。 */
  year?: number;
  context?: { lower_heating_value?: HeatingValue; refrigerant?: RefrigerantBasis };
}

export interface RefrigerantBasis {
  /** leaked_amount：數量就是逸散（補充）量。charge：數量是設備填充量，需另給年逸散率。 */
  basis: "leaked_amount" | "charge";
  /** 年逸散率（%）。basis 為 charge 時必填。 */
  leak_rate_percent?: string | number;
  /** 設備類型。有給就會附上官方附表三的逸散率範圍，並指出所給的逸散率是否落在範圍內。 */
  equipment_type?: RefrigerationEquipment;
}

export interface GasBreakdown {
  gas: Gas;
  factor_kg_per_tj: string;
  gwp: string;
  emissions_kg: string;
  emissions_kg_co2e: string;
  /** 生質燃料的 CO2：單獨表列，不計入排放總量。 */
  excluded_from_total?: boolean;
}

export interface CalcResult {
  ok: true;
  activity: { quantity: string; unit: string; converted_quantity: string; converted_unit: string };
  factor: {
    id: string;
    version: number;
    name: string;
    value: string | null;
    unit: string;
    original_unit: string;
    reference_year: number | null;
    announcement_date: string | null;
    factor_type: string;
    variant: string | null;
    methodology: string | null;
    gas_basis: string;
    gwp_version: string | null;
    significant_figures: number | null;
    source_url: string;
    source_id: string;
  };
  formula: string;
  emissions_kg: string;
  emissions_t: string;
  /** 排放量的氣體基礎：CO2e 或 CO2。兩者不可相加。 */
  emissions_gas_basis: string;
  breakdown?: GasBreakdown[];
  /** 生質燃料燃燒的 CO2（kg），單獨表列，未計入 emissions_kg。 */
  biogenic_co2_kg?: string;
  user_supplied?: {
    lower_heating_value?: { value: string; unit: string; note: string };
    refrigerant_leak?: { basis: string; leak_rate_percent: string | null; equipment_type: string | null; note: string };
  };
  calculated_at: string;
  limitations: string[];
  disclaimer: string;
}

const fail = (code: CalcErrorCode, message: string, details?: Record<string, unknown>): CalcError => ({
  ok: false,
  error: { code, message, ...(details ? { details } : {}) },
});

const DECIMAL = /^\d+(\.\d+)?$/;

/** 把輸入解析成非負的精確十進位。數字先轉成字串（JS 對 0.1 這類值的最短表示是穩定的）。 */
export function parseDecimal(input: string | number | undefined): Big | null {
  if (input === undefined) return null;
  const text = typeof input === "number" ? (Number.isFinite(input) ? String(input) : "") : input.trim().replace(/,/g, "");
  if (!DECIMAL.test(text)) return null;
  return new Big(text);
}

/** 不用科學記號的十進位字串。 */
const plain = (n: Big): string => n.toFixed();

/** 來源數值的有效位數（"0.530" → 3，"0.17" → 2，"74100" → null：整數尾端的零無法判斷）。 */
export function significantFigures(value: string): number | null {
  if (!value.includes(".")) return /0$/.test(value) ? null : value.replace(/^0+/, "").length;
  return value.replace(".", "").replace(/^0+/, "").length;
}

function checkYear(factor: StoredFactor, year: number | undefined, availableYears: number[]): CalcError | null {
  if (year === undefined) return null;
  if (factor.reference_year !== null) {
    if (factor.reference_year === year) return null;
    return fail(
      "year_mismatch",
      `這筆係數適用 ${factor.reference_year} 年，不是 ${year} 年。不會自動用其他年度代替；請改用 ${year} 年的係數，或明確指定要用的年度。`,
      { requested_year: year, factor_year: factor.reference_year, available_years: availableYears },
    );
  }
  if (factor.effective_from && year < Number(factor.effective_from.slice(0, 4))) {
    return fail(
      "factor_not_effective",
      `這筆係數出自 ${factor.effective_from} 生效的公告。公告沒有說明能否回溯適用；本服務的規則是不把它套用到生效前的年度（${year} 年），而本服務沒有收錄更早的版本。`,
      { requested_year: year, effective_from: factor.effective_from },
    );
  }
  return null;
}

const HEATING_UNIT = /^kcal\/(.+)$/i;

/**
 * 算一筆活動的排放量。
 * `availableYears` 只用在年度不符時告訴使用者有哪些年度可選。
 */
export function calculate(
  factor: StoredFactor,
  input: CalcInput,
  now: Date,
  availableYears: number[] = [],
): CalcResult | CalcError {
  const quantity = parseDecimal(input.quantity);
  if (!quantity) return fail("invalid_quantity", "活動數據必須是不小於零的十進位數字，例如 12000 或 \"0.5\"。");

  if (factor.calculability === "lookup_only" || factor.calculability === "pending" || factor.status !== "current") {
    return fail(
      "not_calculable",
      factor.calculability === "pending"
        ? "這筆係數的來源尚未驗證，不能用來計算。"
        : "這筆係數僅供查詢：它的單位或計算邊界不足以安全地直接計算。",
      { factor_id: factor.id, calculability: factor.calculability, usage_notes: factor.usage_notes },
    );
  }

  const yearError = checkYear(factor, input.year, availableYears);
  if (yearError) return yearError;

  try {
    if (factor.factor_type === "fugitive_emission") return fugitive(factor, quantity, input, now);
    return factor.calculability === "needs_heating_value"
      ? combustion(factor, quantity, input, now)
      : direct(factor, quantity, input, now);
  } catch (e) {
    if (e instanceof UnitError) return fail(e.code, e.message, { factor_unit: factor.denominator_unit });
    throw e;
  }
}

function factorSummary(factor: StoredFactor): CalcResult["factor"] {
  return {
    id: factor.id,
    version: factor.version,
    name: factor.name,
    value: factor.value,
    unit: `${factor.numerator_unit}${factor.gas_basis}/${factor.denominator_unit}`,
    original_unit: factor.original_unit,
    reference_year: factor.reference_year,
    announcement_date: factor.announcement_date,
    factor_type: factor.factor_type,
    variant: factor.variant,
    methodology: factor.methodology,
    gas_basis: factor.gas_basis,
    gwp_version: factor.gwp_version,
    significant_figures: factor.value ? significantFigures(factor.value) : null,
    source_url: factor.source_url,
    source_id: factor.source_id,
  };
}

function direct(factor: StoredFactor, quantity: Big, input: CalcInput, now: Date): CalcResult {
  const target = factor.denominator_unit!;
  const unit = resolveUnit(input.quantity_unit, target);
  const converted = convert(quantity, unit, target);
  const kg = converted.times(factor.value!);
  return {
    ok: true,
    activity: { quantity: plain(quantity), unit, converted_quantity: plain(converted), converted_unit: target },
    factor: factorSummary(factor),
    formula: `${plain(converted)} ${target} × ${factor.value} kg${factor.gas_basis}/${target} = ${plain(kg)} kg${factor.gas_basis}`,
    emissions_kg: plain(kg),
    emissions_t: plain(kg.times("0.001")),
    emissions_gas_basis: factor.gas_basis,
    calculated_at: now.toISOString(),
    limitations: [
      ...factor.usage_notes,
      ...(input.year === undefined && factor.reference_year !== null
        ? [`未指定活動年度；使用的是 ${factor.reference_year} 年適用的係數。`]
        : []),
    ],
    disclaimer: DISCLAIMER,
  };
}

function combustion(factor: StoredFactor, quantity: Big, input: CalcInput, now: Date): CalcResult | CalcError {
  const lhv = input.context?.lower_heating_value;
  if (!lhv) {
    return fail(
      "missing_heating_value",
      "這筆係數以熱值為基礎（kg/TJ）。官方沒有公布預設熱值，請在 context.lower_heating_value 提供低位熱值（自行檢測或供應商提供），例如 { value: \"8500\", unit: \"kcal/L\" }。本服務不會代為假設熱值。",
      { factor_id: factor.id, required: "context.lower_heating_value", accepted_units: ["kcal/L", "kcal/kg", "kcal/m3"] },
    );
  }
  const lhvValue = parseDecimal(lhv.value);
  const lhvUnit = HEATING_UNIT.exec(lhv.unit.trim());
  if (!lhvValue || lhvValue.eq(0) || !lhvUnit) {
    return fail("invalid_heating_value", "低位熱值必須是大於零的數字，單位寫成 kcal/L、kcal/kg 或 kcal/m3。");
  }
  const per = resolveUnit(lhvUnit[1]);
  const unit = resolveUnit(input.quantity_unit);
  const converted = convert(quantity, unit, per);
  const energyTj = converted.times(lhvValue).times(TJ_PER_KCAL);

  const breakdown: GasBreakdown[] = factor.components!.map((c) => {
    const gasKg = energyTj.times(c.value);
    const gwp = GWP_AR5[c.gas];
    return {
      gas: c.gas,
      factor_kg_per_tj: c.value,
      gwp,
      emissions_kg: plain(gasKg),
      emissions_kg_co2e: plain(gasKg.times(gwp)),
      ...(c.biogenic ? { excluded_from_total: true } : {}),
    };
  });
  const kg = breakdown.filter((b) => !b.excluded_from_total).reduce((sum, b) => sum.plus(b.emissions_kg_co2e), new Big(0));
  const biogenic = breakdown.find((b) => b.excluded_from_total);

  return {
    ok: true,
    activity: { quantity: plain(quantity), unit, converted_quantity: plain(converted), converted_unit: per },
    factor: factorSummary(factor),
    formula: `活動數據 ${plain(converted)} ${per} × 低位熱值 ${plain(lhvValue)} kcal/${per} × 4.1868×10⁻⁹ TJ/kcal × 排放係數（kg/TJ）× GWP（AR5），CO2、CH4、N2O 分別計算後加總 = ${plain(kg)} kgCO2e`,
    emissions_kg: plain(kg),
    emissions_t: plain(kg.times("0.001")),
    emissions_gas_basis: "CO2e",
    breakdown,
    ...(biogenic ? { biogenic_co2_kg: biogenic.emissions_kg } : {}),
    user_supplied: {
      lower_heating_value: {
        value: plain(lhvValue),
        unit: `kcal/${per}`,
        note: "低位熱值由使用者提供，不是官方資料；結果的正確性取決於這個數值。",
      },
    },
    calculated_at: now.toISOString(),
    limitations: [
      ...(biogenic ? [`生質燃料的 CO2（${biogenic.emissions_kg} kg）已單獨表列於 biogenic_co2_kg，未計入排放量。`] : []),
      ...factor.usage_notes,
    ],
    disclaimer: DISCLAIMER,
  };
}

/**
 * 含氟氣體的逸散（冷媒等）：逸散量 × 溫暖化潛勢。
 * 係數的活動數據是「逸散到大氣的質量」。使用者手上通常只有設備填充量，把填充量直接當逸散量
 * 會高估數十倍，所以這裡要求明說數量是哪一種，不替使用者假設。
 */
function fugitive(factor: StoredFactor, quantity: Big, input: CalcInput, now: Date): CalcResult | CalcError {
  const r = input.context?.refrigerant;
  const equipmentList = Object.entries(REFRIGERATION_EQUIPMENT).map(([id, e]) => ({ equipment_type: id, name: e.name, operating_percent_per_year: e.operating }));
  if (!r) {
    return fail(
      "missing_refrigerant_basis",
      "請在 context.refrigerant.basis 說明數量是哪一種：leaked_amount（實際逸散或補充的量），或 charge（設備填充量，需另給年逸散率 leak_rate_percent）。本服務不會假設，因為把填充量當成逸散量會嚴重高估。",
      { factor_id: factor.id, required: "context.refrigerant.basis", official_leak_rate_ranges: equipmentList },
    );
  }
  const unit = resolveUnit(input.quantity_unit, "kg");
  const mass = convert(quantity, unit, "kg");

  let leaked = mass;
  let rate: Big | null = null;
  const notes: string[] = [];
  if (r.basis === "charge") {
    rate = parseDecimal(r.leak_rate_percent);
    if (!rate || rate.eq(0) || rate.gt(100)) {
      return fail(
        "invalid_leak_rate",
        "以設備填充量計算時，必須提供年逸散率 leak_rate_percent（大於 0、不超過 100 的百分比）。官方附表三只提供各類設備的範圍，沒有單一預設值，請依設備實際情況提供。",
        { official_leak_rate_ranges: equipmentList },
      );
    }
    leaked = mass.times(rate).times("0.01");
    if (r.equipment_type) {
      const e = REFRIGERATION_EQUIPMENT[r.equipment_type];
      const within = rate.gte(e.operating[0]) && rate.lte(e.operating[1]);
      notes.push(
        `官方附表三「${e.name}」的運行排放範圍是每年 ${e.operating[0]}% 至 ${e.operating[1]}%；所給的 ${plain(rate)}% ${within ? "在範圍內" : "不在這個範圍內，請確認依據"}。`,
      );
    } else {
      notes.push("未指定設備類型，沒有與官方附表三的逸散率範圍比對。");
    }
  }
  const kg = leaked.times(factor.value!);

  return {
    ok: true,
    activity: { quantity: plain(quantity), unit, converted_quantity: plain(leaked), converted_unit: "kg" },
    factor: factorSummary(factor),
    formula:
      rate === null
        ? `逸散量 ${plain(leaked)} kg × GWP ${factor.value} = ${plain(kg)} kgCO2e`
        : `填充量 ${plain(mass)} kg × 年逸散率 ${plain(rate)}% × GWP ${factor.value} = ${plain(kg)} kgCO2e`,
    emissions_kg: plain(kg),
    emissions_t: plain(kg.times("0.001")),
    emissions_gas_basis: "CO2e",
    user_supplied: {
      refrigerant_leak: {
        basis: r.basis,
        leak_rate_percent: rate === null ? null : plain(rate),
        equipment_type: r.equipment_type ?? null,
        note:
          rate === null
            ? "數量由使用者聲明為實際逸散（補充）量。"
            : "年逸散率由使用者提供，不是官方的單一數值；結果的正確性取決於這個數值。",
      },
    },
    calculated_at: now.toISOString(),
    limitations: [...notes, ...factor.usage_notes],
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- 批次

export interface BatchTotal {
  available: boolean;
  emissions_kg?: string;
  emissions_t?: string;
  emissions_gas_basis?: string;
  /** 不提供合計的原因。 */
  withheld_reasons?: string[];
  warnings: string[];
}

/** 產品生命週期碳足跡與組織盤查的係數邊界不同，不能加在一起。 */
const boundaryFamily = (factorType: string) =>
  factorType === "product_carbon_footprint" ? "product_footprint" : "organizational_inventory";

/**
 * 只有全部成功、氣體基礎一致、邊界同一類時才給合計。
 * 重複計算無法完全自動判斷，所以同一筆係數出現多次時加上提醒。
 */
export function totalOf(results: (CalcResult | CalcError)[]): BatchTotal {
  const ok = results.filter((r): r is CalcResult => r.ok);
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (ok.length !== results.length) reasons.push("有項目計算失敗，合計會漏算。");
  if (new Set(ok.map((r) => r.emissions_gas_basis)).size > 1) {
    reasons.push("各項目的氣體基礎不同（CO2 與 CO2e），不能相加。");
  }
  if (new Set(ok.map((r) => boundaryFamily(r.factor.factor_type))).size > 1) {
    reasons.push("混用了產品碳足跡係數與組織盤查係數，兩者的計算邊界不同，相加可能重複計算。");
  }
  const ids = ok.map((r) => r.factor.id);
  if (new Set(ids).size !== ids.length) {
    warnings.push("同一筆係數被用了不只一次，請確認這些活動數據沒有重疊。");
  }
  if (ok.some((r) => r.factor.factor_type === "water_supply") && ok.some((r) => r.factor.factor_type === "purchased_electricity")) {
    warnings.push("自來水係數代表供水者的排放（對用水者屬其他間接排放），購入電力屬能源間接排放；彙整到盤查清冊時請分列。");
  }

  if (reasons.length || ok.length === 0) {
    return { available: false, withheld_reasons: reasons.length ? reasons : ["沒有可合計的項目。"], warnings };
  }
  const kg = ok.reduce((sum, r) => sum.plus(r.emissions_kg), new Big(0));
  return {
    available: true,
    emissions_kg: plain(kg),
    emissions_t: plain(kg.times("0.001")),
    emissions_gas_basis: ok[0].emissions_gas_basis,
    warnings,
  };
}

// ---------------------------------------------------------------- 比較

export interface Comparison {
  baseline_emissions_kg: string;
  comparison_emissions_kg: string;
  difference_kg: string;
  /** 兩邊的計算方法是否相同。不同時，差異不可直接解讀為減碳成效。 */
  method_changed: boolean;
  method_change_reasons: string[];
  /** 只有方法相同、係數單位相同時才拆解。兩項相加等於 difference_kg。 */
  decomposition: { activity_effect_kg: string; factor_effect_kg: string; explanation: string } | null;
  interpretation: string;
}

/** 單一對單一的比較與混合冷媒逐成分合併後的比較，用同一套說法。 */
export function interpret(methodChanged: boolean, decomposition: Comparison["decomposition"]): string {
  if (methodChanged) return "兩邊的計算方法或係數口徑不同，這個差異不能直接解讀為實際的減碳成效。";
  if (decomposition && !new Big(decomposition.factor_effect_kg).eq(0)) {
    return "差異中有一部分來自排放係數本身的變動，不是活動量改變造成的。係數為什麼變動，請以官方公告的說明為準。";
  }
  return "兩邊使用相同的係數與方法，差異來自活動量的變化。";
}

export function compare(baseline: CalcResult, comparison: CalcResult): Comparison {
  const a = baseline;
  const b = comparison;
  const reasons: string[] = [];
  if (a.emissions_gas_basis !== b.emissions_gas_basis) reasons.push("氣體基礎不同（CO2 與 CO2e）。");
  if (a.factor.factor_type !== b.factor.factor_type) reasons.push("係數類型不同。");
  if (a.factor.source_id !== b.factor.source_id) reasons.push("係數來自不同的官方來源。");
  if (a.factor.variant !== b.factor.variant) {
    reasons.push("兩筆係數的用途或計算口徑不同（例如電力排碳係數自 114 年度起才劃分產業盤查用與其他用途）。");
  }
  if (a.factor.methodology !== b.factor.methodology) {
    reasons.push("兩筆係數的官方計算方式不同（各年度公告記載的方法曾調整）。");
  }
  if (a.user_supplied || b.user_supplied) {
    const la = a.user_supplied?.lower_heating_value;
    const lb = b.user_supplied?.lower_heating_value;
    if (la?.value !== lb?.value || la?.unit !== lb?.unit) reasons.push("兩邊使用的低位熱值不同。");
    // 填充量乘逸散率是估算，實際逸散量是量測；兩者的差不是活動量的變化。
    const ra = a.user_supplied?.refrigerant_leak?.basis;
    const rb = b.user_supplied?.refrigerant_leak?.basis;
    if (ra && rb && ra !== rb) reasons.push("冷媒數量的計算依據不同（一邊是設備填充量乘年逸散率，一邊是實際逸散量）。");
  }

  const diff = new Big(b.emissions_kg).minus(a.emissions_kg);
  const methodChanged = reasons.length > 0;
  const sameShape =
    !methodChanged && a.factor.value !== null && b.factor.value !== null && a.activity.converted_unit === b.activity.converted_unit;

  let decomposition: Comparison["decomposition"] = null;
  if (sameShape) {
    const qa = new Big(a.activity.converted_quantity);
    const qb = new Big(b.activity.converted_quantity);
    const fa = new Big(a.factor.value!);
    const fb = new Big(b.factor.value!);
    decomposition = {
      activity_effect_kg: plain(qb.minus(qa).times(fa)),
      factor_effect_kg: plain(qb.times(fb.minus(fa))),
      explanation: "活動量效果 =（比較期活動量 − 基準期活動量）× 基準期係數；係數效果 = 比較期活動量 ×（比較期係數 − 基準期係數）。",
    };
  }

  return {
    baseline_emissions_kg: a.emissions_kg,
    comparison_emissions_kg: b.emissions_kg,
    difference_kg: plain(diff),
    method_changed: methodChanged,
    method_change_reasons: reasons,
    decomposition,
    interpretation: interpret(methodChanged, decomposition),
  };
}

// ---------------------------------------------------------------------------
// 碳費試算（《碳費收費辦法》第 3 至 6 條，及第 9 至 11 條的減量額度扣除）。費率與參數由呼叫端傳入（reviewed.ts），這裡不寫死任何數值。
// 第 7、8 條扣的是年排放量（增量抵換、電力業供電），條文沒寫清楚上限與算法，不在範圍內。

export type CarbonFeeRateType = "general" | "preferential_a" | "preferential_b";
export type LeakagePeriod = 1 | 2 | 3;

export interface CarbonFeeInput {
  /** 全廠（場）直接排放與使用電力間接排放的年排放量合計，公噸 CO2e。 */
  annual_emissions_t: string | number;
  /** 排放量所屬的年度（西元）。 */
  emission_year: number;
  rate_type: CarbonFeeRateType;
  /** 經認定為高碳洩漏風險時的期別。不給就是非高碳洩漏風險（係數 1）。 */
  high_carbon_leakage_period?: LeakagePeriod;
  /** 第 9 條第 1 項第 1 款：自願減量專案或抵換專案減量額度，公噸 CO2e。 */
  voluntary_offset_credits_t?: string | number;
  /** 第 9 條第 1 項第 2 款：先期專案減量額度，公噸 CO2e。 */
  early_action_credits_t?: string | number;
  /** 第 10 條：以國外減量額度申請扣除的收費排放量，公噸 CO2e。條文沒有每單位額度的扣除比率，所以收的是扣除量，不是額度數。 */
  foreign_credit_deduction_t?: string | number;
}

export interface CreditDeduction {
  requested_t: string;
  cap_t: string;
  applied_t: string;
  /** 超過上限、這次不能扣的部分。 */
  over_cap_t: string;
}

export interface CarbonFeeError {
  ok: false;
  error: {
    code: "invalid_quantity" | "invalid_rate_type" | "invalid_period" | "fee_year_not_covered" | "credit_not_allowed";
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface CarbonFeeResult {
  ok: true;
  covered: boolean;
  /** 未達徵收門檻時說明原因。 */
  message: string | null;
  emission_year: number;
  annual_emissions_t: string;
  k_value_t: string | null;
  adjustment_coefficient: string | null;
  /** 扣除減量額度前的收費排放量（第 5 條第 2 項），四捨五入取至小數點後第三位。 */
  chargeable_emissions_before_deductions_t: string | null;
  /** 第 9、10 條的扣除。沒有給額度或不是徵收對象時為 null。 */
  deductions: {
    domestic: (CreditDeduction & { items: { kind: "voluntary_or_offset_project" | "early_action_project"; credits_t: string; ratio: string; deduction_t: string; article: string }[] }) | null;
    foreign: (CreditDeduction & { article: string }) | null;
    total_applied_t: string;
  } | null;
  /** 扣除後的收費排放量，四捨五入取至小數點後第三位（第 5 條第 4 項）。 */
  chargeable_emissions_t: string | null;
  rate: { type: CarbonFeeRateType; value: string; unit: string };
  /** 第 5 條第 4 項：取至整數，小數點後無條件捨去。未達門檻時為 null，不是 0。 */
  fee_twd: string | null;
  /** 第 4 條：次年五月底前繳納。 */
  payment_deadline: string;
  formula: string;
  declared_conditions: string[];
  inferences: string[];
  notes: string[];
  basis: {
    rate_document: CarbonFeeRate["document"] & { effective_from: string };
    regulation: { version_date: string; version_ref: string; url: string };
  };
}

const RATE_TYPES: readonly CarbonFeeRateType[] = ["general", "preferential_a", "preferential_b"];
const RATE_NAMES: Record<CarbonFeeRateType, string> = { general: "一般費率", preferential_a: "優惠費率 A", preferential_b: "優惠費率 B" };
const RATE_CONDITIONS: Record<CarbonFeeRateType, string | null> = {
  general: null,
  preferential_a: "實施中央主管機關核定之自主減量計畫，且符合「徵收對象溫室氣體減量指定目標」公告附表一、行業別指定削減率（碳費徵收費率公告事項三（一））。",
  preferential_b: "實施中央主管機關核定之自主減量計畫，且符合「徵收對象溫室氣體減量指定目標」公告附表二、技術標竿指定削減率（碳費徵收費率公告事項三（二））。",
};

const feeError = (code: CarbonFeeError["error"]["code"], message: string, details?: Record<string, unknown>): CarbonFeeError => ({
  ok: false,
  error: { code, message, ...(details ? { details } : {}) },
});

export function carbonFee(input: CarbonFeeInput, rates: readonly CarbonFeeRate[], reg: CarbonFeeRegulation, now: Date): CarbonFeeResult | CarbonFeeError {
  const emissions = parseDecimal(input.annual_emissions_t);
  if (!emissions) return feeError("invalid_quantity", "年排放量必須是非負的十進位數字（公噸 CO2e）。");
  const creditFields = ["voluntary_offset_credits_t", "early_action_credits_t", "foreign_credit_deduction_t"] as const;
  const badCredit = creditFields.find((f) => input[f] !== undefined && !parseDecimal(input[f]!));
  if (badCredit) return feeError("invalid_quantity", `${badCredit} 必須是非負的十進位數字（公噸 CO2e）。`, { field: badCredit });
  // 0 視同沒給：AI 用戶端常把選填欄位填 0，不能因此觸發額度的適用規則或產生空的扣除。
  const credit = (f: (typeof creditFields)[number]) => {
    const v = input[f] === undefined ? null : parseDecimal(input[f]!);
    return v && v.gt(0) ? v : null;
  };
  const voluntary = credit("voluntary_offset_credits_t");
  const early = credit("early_action_credits_t");
  const foreign = credit("foreign_credit_deduction_t");
  if (!RATE_TYPES.includes(input.rate_type)) {
    return feeError("invalid_rate_type", "費率種類只能是 general、preferential_a 或 preferential_b。", { allowed: RATE_TYPES });
  }
  const period = input.high_carbon_leakage_period;
  const highLeakage = period !== undefined;
  if (highLeakage && !(period in reg.adjustment_by_period)) {
    return feeError("invalid_period", "《碳費收費辦法》第 6 條只定義第一至第三期。", { allowed: reg.adjustment_by_period });
  }

  // 費率依排放年度對應：取第一個適用年度不晚於該年的最新一筆公告。
  const schedule = [...rates].filter((r) => r.first_emission_year <= input.emission_year).sort((a, b) => b.first_emission_year - a.first_emission_year)[0];
  if (!schedule) {
    const first = Math.min(...rates.map((r) => r.first_emission_year));
    return feeError("fee_year_not_covered", `${input.emission_year} 年的排放量不在碳費徵收範圍：第一份費率公告適用 ${first} 年起的排放量。`, { first_emission_year: first });
  }

  const rateValue = schedule[input.rate_type];
  const declared = [RATE_CONDITIONS[input.rate_type]].filter((c): c is string => c !== null);
  if (highLeakage) declared.push(`經中央主管機關核定自主減量計畫，並經審查認定為高碳洩漏風險，適用第${period}期排放量調整係數（第 6 條第 1 項）。`);
  const notes = [
    "徵收對象另須是依氣候變遷因應法第 21 條第 1 項公告應盤查登錄及查驗的排放源，且屬電力、燃氣供應業及製造業（第 3 條）；本服務不查證。",
    "未計入第 7、8 條的年排放量扣除（增量抵換、生產電力事業提供電力消費之排放量）。",
  ];
  const usesCredits = Boolean(voluntary || early || foreign);
  if (foreign) declared.push(`以中央主管機關認可之國外減量額度申請扣除收費排放量 ${plain(foreign)} 公噸（第 10 條）；扣除量由使用者提供，本服務不換算額度數。`);
  if (highLeakage) notes.push("高碳洩漏風險的認定須於繳費當年度一月三十一日前申請（第 6 條第 3 項）。");
  if (input.emission_year >= now.getUTCFullYear()) notes.push("該排放年度尚未結束，結果是以目前公告費率所做的估算；費率每兩年檢討，可能調整。");

  const common = {
    ok: true as const,
    emission_year: input.emission_year,
    annual_emissions_t: plain(emissions),
    rate: { type: input.rate_type, value: rateValue, unit: schedule.unit },
    payment_deadline: `${input.emission_year + 1}-05-31`,
    formula: "碳費 = 收費排放量 × 徵收費率；收費排放量 =（年排放量 − K值）× 排放量調整係數值（第 5 條）",
    declared_conditions: declared,
    inferences: [
      `費率依排放年度對應：${schedule.effective_from} 生效的公告適用 ${schedule.first_emission_year} 年起的排放量。這是依第 4 條「公告生效次年起，每年五月底前」依前一年排放量繳費推論的，條文沒有明寫排放年度。`,
    ],
    notes,
    basis: {
      rate_document: { ...schedule.document, effective_from: schedule.effective_from },
      regulation: { version_date: reg.version_date, version_ref: reg.version_ref, url: reg.url },
    },
  };

  if (emissions.lt(reg.coverage_threshold_t)) {
    if (usesCredits) notes.push("不是徵收對象，減量額度不適用。");
    return {
      ...common,
      covered: false,
      message: `年排放量未達 ${reg.coverage_threshold_t} 公噸 CO2e，依《碳費收費辦法》第 3 條不是碳費徵收對象。`,
      k_value_t: null,
      adjustment_coefficient: null,
      chargeable_emissions_before_deductions_t: null,
      deductions: null,
      chargeable_emissions_t: null,
      fee_twd: null,
    };
  }

  // 額度的適用規則放在門檻判斷之後：不是徵收對象時一律回答「不是徵收對象」，不因額度種類回錯誤。
  const cr = reg.credits;
  const firstFeeYear = Math.min(...rates.map((r) => r.first_emission_year));
  const lastEarlyYear = firstFeeYear + cr.early_action_years - 1;
  if (early && input.emission_year > lastEarlyYear) {
    return feeError("credit_not_allowed", `先期專案減量額度僅得於碳費開徵後之前${cr.early_action_years}年扣除（第 9 條第 2 項）；本服務將其對應為 ${firstFeeYear} 至 ${lastEarlyYear} 年的排放量（推論），${input.emission_year} 年不適用。`, { allowed_emission_years: [firstFeeYear, lastEarlyYear] });
  }
  if (foreign && highLeakage) {
    return feeError("credit_not_allowed", "第 10 條第 1 項只允許非高碳洩漏風險事業以國外減量額度扣除收費排放量。");
  }

  const k = highLeakage ? reg.k_value_high_leakage_t : reg.k_value_t;
  const coefficient = highLeakage ? reg.adjustment_by_period[period] : reg.adjustment_not_high_leakage;
  // 第 5 條第 4 項：收費排放量四捨五入取至小數點後第三位；碳費取至整數，小數點後無條件捨去。
  const before = emissions.minus(k).times(coefficient).round(3, Big.roundHalfUp);

  let deductions: CarbonFeeResult["deductions"] = null;
  let chargeable = before;
  if (usesCredits) {
    const capped = (requested: Big, share: string): CreditDeduction => {
      const cap = before.times(share);
      const applied = requested.gt(cap) ? cap : requested;
      return { requested_t: plain(requested), cap_t: plain(cap), applied_t: plain(applied), over_cap_t: plain(requested.minus(applied)) };
    };
    const earlyRatio = highLeakage ? cr.early_action_ratio_high_leakage : cr.early_action_ratio_not_high_leakage;
    const items = [
      ...(voluntary ? [{ kind: "voluntary_or_offset_project" as const, credits: voluntary, ratio: cr.voluntary_or_offset_ratio, article: "第 9 條第 1 項第 1 款" }] : []),
      ...(early ? [{ kind: "early_action_project" as const, credits: early, ratio: earlyRatio, article: "第 9 條第 1 項第 2 款" }] : []),
    ].map((i) => ({ kind: i.kind, credits_t: plain(i.credits), ratio: i.ratio, deduction_t: plain(i.credits.times(i.ratio)), article: i.article }));
    const domestic = items.length
      ? { ...capped(items.reduce((s, i) => s.plus(i.deduction_t), new Big(0)), cr.domestic_cap_share), items }
      : null;
    const foreignDeduction = foreign ? { ...capped(foreign, cr.foreign_cap_share), article: "第 10 條第 1 項" } : null;
    const total = new Big(domestic?.applied_t ?? 0).plus(foreignDeduction?.applied_t ?? 0);
    deductions = { domestic, foreign: foreignDeduction, total_applied_t: plain(total) };
    chargeable = before.minus(total).round(3, Big.roundHalfUp);

    common.inferences.push("扣除後的收費排放量同樣依第 5 條第 4 項四捨五入取至小數點後第三位；條文只規定收費排放量的取位，沒有另外規定扣除後的取位。");
    common.inferences.push("10% 與 5% 的上限都以扣除前的收費排放量計算；國內上限比的是額度乘上扣除比率後的扣除量，不是額度數。條文寫「扣除上限不得超過事業收費排放量之百分之十（五）」，沒有另外說明。");
    if (domestic && foreignDeduction) common.inferences.push("國內（第 9 條）與國外（第 10 條）的上限分開計算，合計最多扣除收費排放量的 15%；兩條各自規定上限，條文沒有合併上限。");
    if (early) common.inferences.push(`先期專案額度的「碳費開徵後之前${cr.early_action_years}年」（第 9 條第 2 項）對應為 ${firstFeeYear} 至 ${lastEarlyYear} 年的排放量（${firstFeeYear + 1} 至 ${lastEarlyYear + 1} 年繳費），條文沒有明寫是排放年度還是繳費年度，兩種算法結果相同。`);
    notes.push(`以減量額度扣除須於每年五月底前，檢具減量額度註銷證明文件，併同碳費申報向中央主管機關申請（第 11 條）。本服務不查證額度是否已取得或註銷。`);
    notes.push("扣除比率與上限由中央主管機關定期檢討（第 9 條第 3 項、第 10 條第 2 項）。");
    if (new Big(domestic?.over_cap_t ?? 0).gt(0) || new Big(foreignDeduction?.over_cap_t ?? 0).gt(0)) {
      notes.push("申請的扣除量超過上限，超過的部分不扣。本服務只計算可扣的總量，不決定註銷哪些額度。");
    }
  }
  const feeTwd = chargeable.times(rateValue).round(0, Big.roundDown);

  return {
    ...common,
    covered: true,
    message: null,
    k_value_t: k,
    adjustment_coefficient: coefficient,
    chargeable_emissions_before_deductions_t: before.toFixed(3),
    deductions,
    chargeable_emissions_t: chargeable.toFixed(3),
    fee_twd: plain(feeTwd),
  };
}
