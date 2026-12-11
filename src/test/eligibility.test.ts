import { describe, it, expect } from "vitest";
import { ageOn, checkEligibility, effectiveMaxAge, DEMO_PROFILE, type Opportunity } from "../lib/eligibility";

const base: Opportunity = {
  id: 1, title: "T", organization: null, sector: "Defence", sub_category: null, is_all_india: true, eligible_states: null,
  age_cutoff_date: "2026-01-01", min_age: 16, max_age_general: 21, relaxation_obc: 3, relaxation_sc_st: 5, relaxation_ews: 0,
  relaxation_pwd: 10, relaxation_female: 2, must_be_unmarried: true, min_qualification: "12th", accepted_streams: ["PCM"],
  min_percentage: 60, final_year_eligible: false, required_exam_score: null, gender_eligibility: null,
  application_fee_general: 100, application_fee_reserved: 0, photo_spec: null, signature_spec: null, last_date: "2026-12-31",
  official_apply_url: null, notification_pdf_url: null,
};

describe("eligibility", () => {
  it("computes exact age on cutoff", () => {
    expect(ageOn("2007-05-15", "2026-05-14")).toBe(18);
    expect(ageOn("2007-05-15", "2026-05-15")).toBe(19);
  });
  it("adds category, pwd and female relaxations", () => {
    expect(effectiveMaxAge(base, { ...DEMO_PROFILE, category: "OBC-NCL", is_pwd: true, gender: "Female" })).toBe(36);
    expect(effectiveMaxAge(base, { ...DEMO_PROFILE, category: "ST" })).toBe(26);
  });
  it("demo student is eligible", () => {
    expect(checkEligibility(base, DEMO_PROFILE).eligible).toBe(true);
  });
  it("married student fails unmarried rule", () => {
    expect(checkEligibility(base, { ...DEMO_PROFILE, marital_status: "Married" }).eligible).toBe(false);
  });
  it("final-year student fails when not allowed", () => {
    expect(checkEligibility(base, { ...DEMO_PROFILE, is_final_year: true }).eligible).toBe(false);
  });
  it("lower qualification, wrong stream, low % and domicile fail", () => {
    expect(checkEligibility(base, { ...DEMO_PROFILE, highest_qualification: "10th" }).eligible).toBe(false);
    expect(checkEligibility(base, { ...DEMO_PROFILE, stream: "Arts" }).eligible).toBe(false);
    expect(checkEligibility(base, { ...DEMO_PROFILE, percentage: 50 }).eligible).toBe(false);
    expect(checkEligibility({ ...base, is_all_india: false, eligible_states: ["Bihar"] }, DEMO_PROFILE).eligible).toBe(false);
  });
  it("gender restriction applies", () => {
    expect(checkEligibility({ ...base, gender_eligibility: "Female" }, DEMO_PROFILE).eligible).toBe(false);
    expect(checkEligibility({ ...base, gender_eligibility: "Female" }, { ...DEMO_PROFILE, gender: "Female" }).eligible).toBe(true);
  });
});
