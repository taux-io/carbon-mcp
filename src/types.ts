/**
 * 領域型別。詞彙：
 * - 係數（factor）：一筆官方公布的排放係數，或一組依氣體分列的係數（燃料）。
 * - reference_year：係數「適用」的年度（資料年度）。不是公告年份。
 * - announcement_*：官方公告的年份／日期。只存在官方頁面上觀察到的值，推論的一律 null。
 */

export type Category = "electricity" | "water" | "fuel_combustion" | "refrigerant" | "product_footprint";

export type FactorType =
  | "purchased_electricity"
  | "water_supply"
  | "stationary_combustion"
  | "mobile_combustion"
  | "fugitive_emission"
  | "product_carbon_footprint";

/** 係數分子的氣體基礎。CO2 與 CO2e 不可相加（台水公布的是 CO2）。 */
export type GasBasis = "CO2e" | "CO2";

export type Gas = "CO2" | "CH4" | "N2O";

/**
 * 能不能直接拿來算：
 * - direct：活動量 × 係數即可。
 * - needs_heating_value：係數以熱值為基礎（kg/TJ），使用者必須提供低位熱值。
 * - lookup_only：只能查，不能算（邊界或單位語意不足以安全計算）。
 * - pending：來源尚未驗證。
 */
export type Calculability = "direct" | "needs_heating_value" | "lookup_only" | "pending";

export type SourceStatus = "active" | "pending_key" | "pending_verification";

export interface DataSource {
  id: string;
  organization: string;
  dataset_code: string | null;
  dataset_name: string;
  official_url: string;
  api_url: string | null;
  /** 授權條款名稱。未能在官方頁面確認時為 null，並在 license_note 說明。 */
  license: string | null;
  license_note: string | null;
  update_frequency: string | null;
  ingestion: "api_sync" | "reviewed_import";
  status: SourceStatus;
  notes: string | null;
}

export interface SourceDocument {
  id: string;
  source_id: string;
  title: string;
  url: string;
  /** 官方頁面上觀察到的發布日期（ISO）。沒觀察到就是 null。 */
  published_date: string | null;
  document_ref: string | null;
  sha256: string | null;
  format: string;
  reviewed_at: string;
  notes: string | null;
}

export interface GasComponent {
  gas: Gas;
  /** 十進位字串，kg/TJ。 */
  value: string;
  /** 生質燃料的 CO2：要計算並單獨表列，但不計入排放總量（環境部盤查作業指引）。 */
  biogenic?: boolean;
}

export interface Factor {
  id: string;
  source_id: string;
  document_id: string | null;
  source_record_id: string | null;
  name: string;
  name_en: string | null;
  aliases: string[];
  category: Category;
  factor_type: FactorType;
  /** 同一來源、同一年度下的區分（例如電力的用途別、燃料的控制技術）。 */
  variant: string | null;
  gas_basis: GasBasis;
  /** 單一數值的係數；燃料這種分氣體的係數為 null，數值在 components。十進位字串，照官方公布的寫法。 */
  value: string | null;
  components: GasComponent[] | null;
  numerator_unit: "kg";
  /** 標準化後的分母單位（見 units.ts）。無法標準化的宣告單位為 null，此時 calculability 不會是 direct。 */
  denominator_unit: string | null;
  /** 來源的原始單位寫法。 */
  original_unit: string;
  reference_year: number | null;
  announcement_year: number | null;
  announcement_date: string | null;
  effective_from: string | null;
  effective_to: string | null;
  scope: string | null;
  lifecycle_boundary: string | null;
  /** 邊界是來源明文寫的（stated）還是從引用文獻推論的（inferred）。 */
  boundary_basis: "stated" | "inferred" | null;
  methodology: string | null;
  gwp_version: string | null;
  calculability: Calculability;
  usage_notes: string[];
  source_url: string;
  /** 來源的原始紀錄，原樣保留。 */
  original: Record<string, unknown> | null;
}

/** 資料庫中的係數：多了版本與時間。 */
export interface StoredFactor extends Factor {
  version: number;
  status: "current" | "withdrawn";
  retrieved_at: string;
  content_hash: string;
}

/** 碳費徵收費率公告。費率改變時新增一筆，舊的保留，過去年度的試算才能重現。 */
export interface CarbonFeeRate {
  id: string;
  /** 公告主旨寫的生效日（ISO）。 */
  effective_from: string;
  /** 適用的第一個排放年度。依《碳費收費辦法》第 4 條推論，條文沒有明寫「排放年度」。 */
  first_emission_year: number;
  unit: string;
  general: string;
  preferential_a: string;
  preferential_b: string;
  document: { ref: string; published_date: string; gazette: string; url: string };
}

/** 《碳費收費辦法》第 3、5、6、9、10 條的參數。 */
export interface CarbonFeeRegulation {
  version_date: string;
  version_ref: string;
  url: string;
  coverage_threshold_t: string;
  k_value_t: string;
  k_value_high_leakage_t: string;
  adjustment_by_period: Readonly<Record<1 | 2 | 3, string>>;
  adjustment_not_high_leakage: string;
  /** 第 9、10 條的減量額度扣除比率與上限。 */
  credits: {
    /** 第 9 條第 1 項：國內減量額度扣除上限占收費排放量的比例。 */
    domestic_cap_share: string;
    /** 第 9 條第 1 項第 1 款：自願減量專案或抵換專案減量額度。 */
    voluntary_or_offset_ratio: string;
    /** 第 9 條第 1 項第 2 款：先期專案減量額度。 */
    early_action_ratio_not_high_leakage: string;
    early_action_ratio_high_leakage: string;
    /** 第 9 條第 2 項：先期專案額度僅得於碳費開徵後之前幾年扣除。 */
    early_action_years: number;
    /** 第 10 條第 1 項：國外減量額度扣除上限占收費排放量的比例。 */
    foreign_cap_share: string;
  };
}
