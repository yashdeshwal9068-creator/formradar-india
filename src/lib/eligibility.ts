export const SECTORS = ["Defence","Central Govt","State Govt","PSU","Private IT/Corp","Entrance Exam","Scholarship","Apprenticeship"] as const;
export const STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];
export const QUALIFICATIONS = ["10th","12th","ITI","Diploma","Graduate","Post-Graduate","PhD"] as const;
export const STREAMS = ["PCM","PCB","Commerce","Arts","B.Tech","B.E.","B.Sc","MCA","M.Sc","Any"] as const;
export const CATEGORIES = ["General","OBC-NCL","SC","ST","EWS"] as const;
export const EXAMS = ["None","GATE","CUET","CAT","AFCAT"] as const;

export interface Opportunity {
  id: string | number; title: string; organization: string | null; sector: string; sub_category: string | null;
  is_all_india: boolean | null; eligible_states: string[] | null; age_cutoff_date: string | null;
  min_age: number | null; max_age_general: number | null; relaxation_obc: number | null; relaxation_sc_st: number | null;
  relaxation_ews: number | null; relaxation_pwd: number | null; relaxation_female: number | null;
  must_be_unmarried: boolean | null; min_qualification: string | null; accepted_streams: string[] | null;
  min_percentage: number | null; final_year_eligible: boolean | null; required_exam_score: string | null;
  gender_eligibility: string | null; application_fee_general: number | null; application_fee_reserved: number | null;
  photo_spec: string | null; signature_spec: string | null; last_date: string; official_apply_url: string | null;
  notification_pdf_url: string | null;
}

export interface StudentProfile {
  full_name: string; dob: string; gender: string; marital_status: string; category: string; is_pwd: boolean;
  domicile_state: string; highest_qualification: string; stream: string; percentage: number | null;
  is_final_year: boolean; qualified_exams: string[];
}

export const EMPTY_PROFILE: StudentProfile = {
  full_name: "", dob: "", gender: "Male", marital_status: "Unmarried", category: "General", is_pwd: false,
  domicile_state: "Uttar Pradesh", highest_qualification: "12th", stream: "PCM", percentage: null,
  is_final_year: false, qualified_exams: ["None"],
};

export const DEMO_PROFILE: StudentProfile = {
  full_name: "Aarav Sharma", dob: "2007-05-15", gender: "Male", marital_status: "Unmarried", category: "General",
  is_pwd: false, domicile_state: "Uttar Pradesh", highest_qualification: "12th", stream: "PCM", percentage: 82,
  is_final_year: false, qualified_exams: ["None"],
};

const RANK: Record<string, number> = { "10th": 1, "12th": 2, ITI: 3, Diploma: 3, Graduate: 4, "Post-Graduate": 5, PhD: 6 };

export function qualificationRank(q: string | null): number {
  if (!q) return 0;
  const direct = RANK[q];
  if (direct !== undefined) return direct;
  const s = q.toLowerCase();
  if (s.includes("phd")) return 6;
  if (s.includes("post") || s.includes("pg") || s.includes("master")) return 5;
  if (s.includes("grad") || s.includes("degree") || s.includes("bachelor")) return 4;
  if (s.includes("diploma") || s.includes("iti")) return 3;
  if (s.includes("12")) return 2;
  if (s.includes("10")) return 1;
  return 0;
}

function parseDate(d: string): Date {
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, day ?? 1));
}

export function ageOn(dob: string, on: string): number {
  const b = parseDate(dob), c = parseDate(on);
  let age = c.getUTCFullYear() - b.getUTCFullYear();
  if (c.getUTCMonth() < b.getUTCMonth() || (c.getUTCMonth() === b.getUTCMonth() && c.getUTCDate() < b.getUTCDate())) age--;
  return age;
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysLeft(lastDate: string, today: string = todayISO()): number {
  return Math.round((parseDate(lastDate).getTime() - parseDate(today).getTime()) / 86400000);
}

export function effectiveMaxAge(o: Opportunity, p: StudentProfile): number | null {
  if (o.max_age_general == null) return null;
  let max = o.max_age_general;
  if (p.category === "OBC-NCL") max += o.relaxation_obc ?? 0;
  else if (p.category === "SC" || p.category === "ST") max += o.relaxation_sc_st ?? 0;
  else if (p.category === "EWS") max += o.relaxation_ews ?? 0;
  if (p.is_pwd) max += o.relaxation_pwd ?? 0;
  if (p.gender === "Female") max += o.relaxation_female ?? 0;
  return max;
}

export interface EligibilityResult { eligible: boolean; reasons: string[]; failures: string[] }

const KNOWN_EXAMS = ["GATE", "CUET", "CAT", "AFCAT"];

export function checkEligibility(o: Opportunity, p: StudentProfile, today: string = todayISO()): EligibilityResult {
  const reasons: string[] = [], failures: string[] = [];
  // Age
  if (!p.dob) failures.push("Add date of birth");
  else {
    const age = ageOn(p.dob, o.age_cutoff_date ?? today);
    const max = effectiveMaxAge(o, p);
    if (o.min_age != null && age < o.min_age) failures.push(`Age ${age} below min ${o.min_age}`);
    else if (max != null && age > max) failures.push(`Age ${age} above max ${max}`);
    else reasons.push(`Age ${age} on cutoff${max != null ? ` (max ${max})` : ""}`);
  }
  // Marital
  if (o.must_be_unmarried) {
    if (p.marital_status === "Unmarried") reasons.push("Unmarried ✓");
    else failures.push("Must be unmarried");
  }
  // Qualification
  const need = qualificationRank(o.min_qualification), have = qualificationRank(p.highest_qualification);
  if (have < need) failures.push(`Needs ${o.min_qualification}`);
  else if (p.is_final_year && o.final_year_eligible !== true) failures.push("Final-year not allowed");
  else reasons.push(`${p.highest_qualification}${p.is_final_year ? " (final yr)" : ""} meets ${o.min_qualification ?? "any"}`);
  // Stream
  const streams = o.accepted_streams ?? [];
  if (streams.length === 0 || streams.includes("Any") || streams.includes(p.stream)) reasons.push(`Stream ${p.stream}`);
  else failures.push(`Stream must be ${streams.join("/")}`);
  // Percentage
  if (o.min_percentage != null && o.min_percentage > 0) {
    if (p.percentage != null && p.percentage >= o.min_percentage) reasons.push(`${p.percentage}% ≥ ${o.min_percentage}%`);
    else failures.push(`Needs ${o.min_percentage}%`);
  }
  // Gender
  const g = (o.gender_eligibility ?? "").trim().toLowerCase();
  if (g && !["all", "any", "both", "male/female", "all genders"].includes(g)) {
    if (g.includes(p.gender.toLowerCase()) && !(p.gender === "Male" && g.includes("female") && !g.includes("male/"))) reasons.push(`${p.gender} eligible`);
    else failures.push(`Only ${o.gender_eligibility}`);
  }
  // Domicile
  if (o.is_all_india === true) reasons.push("All India");
  else if ((o.eligible_states ?? []).includes(p.domicile_state)) reasons.push(`${p.domicile_state} domicile`);
  else failures.push("Domicile not eligible");
  // Exam score
  if (o.required_exam_score) {
    const req = KNOWN_EXAMS.filter((e) => new RegExp(`\\b${e}\\b`, "i").test(o.required_exam_score ?? ""));
    if (req.length > 0) {
      const hit = req.find((e) => p.qualified_exams.includes(e));
      if (hit) reasons.push(`${hit} qualified`);
      else failures.push(`Needs ${req.join("/")} score`);
    }
  }
  return { eligible: failures.length === 0, reasons, failures };
}
