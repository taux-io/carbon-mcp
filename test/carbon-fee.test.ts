import { describe, expect, it } from "vitest";

import { CARBON_FEE_RATES, CARBON_FEE_REGULATION } from "../src/data/reviewed";
import { carbonFee, type CarbonFeeError, type CarbonFeeInput, type CarbonFeeResult } from "../src/engine";
import { calculateCarbonFee } from "../src/service";
import type { CarbonFeeRate } from "../src/types";

const NOW = new Date("2026-12-02T00:00:00Z");

const fee = (input: Partial<CarbonFeeInput>, rates: readonly CarbonFeeRate[] = CARBON_FEE_RATES) =>
  carbonFee({ annual_emissions_t: 30000, emission_year: 2025, rate_type: "general", ...input }, rates, CARBON_FEE_REGULATION, NOW);

const ok = (r: CarbonFeeResult | CarbonFeeError): CarbonFeeResult => {
  if (!r.ok) throw new Error(`expected ok, got ${r.error.code}: ${r.error.message}`);
  return r;
};
const err = (r: CarbonFeeResult | CarbonFeeError): CarbonFeeError["error"] => {
  if (r.ok) throw new Error("expected an error");
  return r.error;
};

describe("official values", () => {
  it("records the rates, K value and adjustment coefficients exactly as published", () => {
    expect(CARBON_FEE_RATES[0]).toMatchObject({ general: "300", preferential_a: "50", preferential_b: "100", effective_from: "2025-01-01" });
    expect(CARBON_FEE_RATES[0].document.ref).toBe("環部氣字第1139111514號");
    expect(CARBON_FEE_REGULATION).toMatchObject({ coverage_threshold_t: "25000", k_value_t: "25000", k_value_high_leakage_t: "0", adjustment_not_high_leakage: "1" });
    expect(CARBON_FEE_REGULATION.adjustment_by_period).toEqual({ 1: "0.2", 2: "0.4", 3: "0.6" });
  });
});

describe("25,000 t coverage threshold (Art. 3)", () => {
  it("below the threshold says the business is not covered instead of a zero fee", () => {
    const r = ok(fee({ annual_emissions_t: "24999.999" }));
    expect(r.covered).toBe(false);
    expect(r.fee_twd).toBeNull();
    expect(r.chargeable_emissions_t).toBeNull();
    expect(r.message).toContain("第 3 條");
  });

  it("exactly at the threshold is covered, and the general rate charges nothing above K", () => {
    const r = ok(fee({ annual_emissions_t: 25000 }));
    expect(r.covered).toBe(true);
    expect(r.chargeable_emissions_t).toBe("0.000");
    expect(r.fee_twd).toBe("0");
  });

  it("a high-leakage business below the threshold is still not covered", () => {
    expect(ok(fee({ annual_emissions_t: 20000, high_carbon_leakage_period: 1 })).covered).toBe(false);
  });

  it("names the coverage conditions it cannot check", () => {
    const r = ok(fee({}));
    expect(r.notes.join()).toContain("電力、燃氣供應業及製造業");
  });
});

describe("general rate (Art. 5)", () => {
  it("30,000 t: (30,000 − 25,000) × 1 × 300 = 1,500,000", () => {
    const r = ok(fee({}));
    expect(r.k_value_t).toBe("25000");
    expect(r.adjustment_coefficient).toBe("1");
    expect(r.chargeable_emissions_t).toBe("5000.000");
    expect(r.rate).toMatchObject({ type: "general", value: "300" });
    expect(r.fee_twd).toBe("1500000");
  });
});

describe("high carbon leakage (Art. 5 para. 3, Art. 6)", () => {
  it("sets K to zero and applies the period coefficient 0.2, 0.4, 0.6", () => {
    const expected = { 1: ["0.2", "6000.000", "1800000"], 2: ["0.4", "12000.000", "3600000"], 3: ["0.6", "18000.000", "5400000"] } as const;
    for (const period of [1, 2, 3] as const) {
      const r = ok(fee({ high_carbon_leakage_period: period }));
      expect(r.k_value_t).toBe("0");
      expect([r.adjustment_coefficient, r.chargeable_emissions_t, r.fee_twd]).toEqual(expected[period]);
    }
  });

  it("states the conditions the user declared and the application deadline", () => {
    const r = ok(fee({ high_carbon_leakage_period: 1 }));
    expect(r.declared_conditions.join()).toContain("高碳洩漏風險");
    expect(r.declared_conditions.join()).toContain("自主減量計畫");
    expect(r.notes.join()).toContain("一月三十一日");
  });

  it("rejects a period that the regulation does not define", () => {
    expect(err(fee({ high_carbon_leakage_period: 4 as 1 })).code).toBe("invalid_period");
  });
});

describe("preferential rates", () => {
  it("rate A is 50 and rate B is 100 per tonne", () => {
    const a = ok(fee({ rate_type: "preferential_a" }));
    expect([a.rate.value, a.fee_twd]).toEqual(["50", "250000"]);
    expect(a.declared_conditions.join()).toContain("附表一、行業別指定削減率");
    const b = ok(fee({ rate_type: "preferential_b" }));
    expect([b.rate.value, b.fee_twd]).toEqual(["100", "500000"]);
    expect(b.declared_conditions.join()).toContain("附表二、技術標竿指定削減率");
  });

  it("combines with the high-leakage coefficient", () => {
    expect(ok(fee({ rate_type: "preferential_a", high_carbon_leakage_period: 1 })).fee_twd).toBe("300000");
  });
});

describe("rounding (Art. 5 para. 4)", () => {
  it("rounds chargeable emissions half up to three decimals, not half to even", () => {
    // 0.0005 取到第三位：四捨五入是 0.001，銀行家進位會是 0.000。
    expect(ok(fee({ annual_emissions_t: "25000.0005" })).chargeable_emissions_t).toBe("0.001");
  });

  it("truncates the fee to a whole number instead of rounding it", () => {
    // 5,000.1234 → 5,000.123；× 300 = 1,500,036.9 → 1,500,036
    const r = ok(fee({ annual_emissions_t: "30000.1234" }));
    expect(r.chargeable_emissions_t).toBe("5000.123");
    expect(r.fee_twd).toBe("1500036");
  });

  it("rounds after applying the coefficient, not before", () => {
    // 25,000.0025 × 0.2 = 5,000.0005 → 5,000.001；× 300 = 1,500,000.3 → 1,500,000
    const r = ok(fee({ annual_emissions_t: "25000.0025", high_carbon_leakage_period: 1 }));
    expect(r.chargeable_emissions_t).toBe("5000.001");
    expect(r.fee_twd).toBe("1500000");
  });
});

describe("which rate applies to which emission year", () => {
  const later: CarbonFeeRate = { ...CARBON_FEE_RATES[0], id: "later", effective_from: "2027-01-01", first_emission_year: 2027, general: "500" };

  it("uses the latest notice whose first emission year is not after the given year", () => {
    expect(ok(fee({ emission_year: 2026 }, [CARBON_FEE_RATES[0], later])).rate.value).toBe("300");
    expect(ok(fee({ emission_year: 2027 }, [CARBON_FEE_RATES[0], later])).rate.value).toBe("500");
  });

  it("says the year is not subject to the fee before the first notice", () => {
    const e = err(fee({ emission_year: 2024 }));
    expect(e.code).toBe("fee_year_not_covered");
    expect(e.details?.first_emission_year).toBe(2025);
  });

  it("marks the year mapping as an inference and cites the notice", () => {
    const r = ok(fee({}));
    expect(r.basis.rate_document).toMatchObject({ ref: "環部氣字第1139111514號", effective_from: "2025-01-01" });
    expect(r.inferences.join()).toContain("第 4 條");
    expect(r.payment_deadline).toBe("2026-05-31");
  });

  it("flags a year that has not ended as an estimate under the current rates", () => {
    expect(ok(fee({ emission_year: 2026 })).notes.join()).toContain("估算");
    expect(ok(fee({ emission_year: 2025 })).notes.join()).not.toContain("估算");
  });
});

describe("invalid input", () => {
  it("rejects negative and non-numeric emissions", () => {
    expect(err(fee({ annual_emissions_t: -1 })).code).toBe("invalid_quantity");
    expect(err(fee({ annual_emissions_t: "三萬" })).code).toBe("invalid_quantity");
  });

  it("rejects an unknown rate type", () => {
    expect(err(fee({ rate_type: "discount" as "general" })).code).toBe("invalid_rate_type");
  });
});

describe("service", () => {
  it("uses the reviewed rates and adds the regulation, attribution and disclaimer", () => {
    const r = calculateCarbonFee({ annual_emissions_t: 30000, emission_year: 2025, rate_type: "general" }, NOW);
    if (!r.ok) throw new Error(r.error.message);
    expect(r.fee_twd).toBe("1500000");
    expect(r.basis.regulation).toMatchObject({ version_ref: "環部氣字第1159110565號" });
    expect(r.attribution).toContain("非官方");
    expect(r.disclaimer).toContain("非官方");
  });
});
