# FormRadar India

Build a clean, fast, mobile-first Next.js (App Router) + Tailwind CSS web application called FormRadar India connected to Supabase (@supabase/supabase-js).

Use these exact Supabase credentials (support process.env.NEXT_PUBLIC_SUPABASE_URL and process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, with these exact values as fallbacks so the app works immediately out of the box):
- Supabase Project URL: [https://glmhepqmategjmanwztj.supabase.co](https://glmhepqmategjmanwztj.supabase.co)
- Supabase Publishable / Anon Key: sb_publishable_R3uoiOf29Vn3V5_ign7hxg_RhAg_Gso

Connect to these exact existing Supabase tables and columns:
1. opportunities: id, title, organization, sector ('Defence', 'Central Govt', 'State Govt', 'PSU', 'Private IT/Corp', 'Entrance Exam', 'Scholarship', 'Apprenticeship'), sub_category, is_all_india (boolean), eligible_states (text[]), age_cutoff_date (date), min_age (int), max_age_general (int), relaxation_obc (int), relaxation_sc_st (int), relaxation_ews (int), relaxation_pwd (int), relaxation_female (int), must_be_unmarried (boolean), min_qualification (text), accepted_streams (text[]), min_percentage (numeric), final_year_eligible (boolean), required_exam_score (text), gender_eligibility (text), application_fee_general (int), application_fee_reserved (int), photo_spec (text), signature_spec (text), last_date (date), official_apply_url (text), notification_pdf_url (text).
2. student_profiles: user_id, full_name, dob, gender, marital_status, category, is_pwd, domicile_state, highest_qualification, stream, percentage, is_final_year, qualified_exams (text[]).

Build two seamless views on the main page (include instant Guest Mode saved in localStorage so any student can test immediately without logging in, plus optional Supabase Auth email/password sign-in to save their profile to student_profiles):
1. Student Master Profile Form: Clean multi-section form with Full Name, DOB, Gender (Male, Female, Other), Marital Status (Unmarried, Married), Category (General, OBC-NCL, SC, ST, EWS), PwD checkbox, Domicile State (all 28 Indian states & 8 UTs), Highest Qualification (10th, 12th, ITI, Diploma, Graduate, Post-Graduate, PhD), Stream (PCM, PCB, Commerce, Arts, B.Tech, B.E., B.Sc, MCA, M.Sc, Any), Percentage, Final Year student checkbox, and Qualified Exams multi-select (None, GATE, CUET, CAT, AFCAT). Add a one-click 'Load Demo Student (12th PCM Unmarried)' button for instant testing.
2. Smart Eligibility Dashboard: Fetch all active rows from opportunities where last_date >= today. Write a strict TypeScript eligibility engine that checks:
- Exact age in years on age_cutoff_date (or today if null).
- Effective Max Age = max_age_general + applicable category relaxation (relaxation_obc for OBC-NCL, relaxation_sc_st for SC/ST, relaxation_ews for EWS) + (relaxation_pwd if is_pwd) + (relaxation_female if Female).
- must_be_unmarried: if true, student marital_status must be 'Unmarried'.
- Qualification rank (10th: 1, 12th: 2, ITI: 3, Diploma: 3, Graduate: 4, Post-Graduate: 5, PhD: 6) >= required rank; if student is is_final_year, final_year_eligible must be true.
- Stream match: accepted_streams includes 'Any' or matches student's stream.
- Percentage >= min_percentage, Gender match, and Domicile (is_all_india === true OR eligible_states contains domicile_state).
- Display sector filter tabs (All, Defence, Central Govt, State Govt, PSU, Private IT/Corp, Entrance Exam, Scholarship, Apprenticeship), green match reason badges (e.g., 'Eligible • Age 18 on cutoff'), countdown days left, Photo/Signature specs, Fee breakdown, and 'Official Apply' + 'Notification PDF' buttons.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b76bc0ba-8575-4508-99b6-bb35dec25fac).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
