import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CATEGORIES, DEMO_PROFILE, EXAMS, QUALIFICATIONS, STATES, STREAMS, type StudentProfile } from "@/lib/eligibility";

const sel = "h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <legend className="px-2 font-display text-sm font-bold uppercase tracking-wider text-primary">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Pick({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className={sel} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

export function ProfileForm({ profile, onChange, onSubmit, saving }: { profile: StudentProfile; onChange: (p: StudentProfile) => void; onSubmit: () => void; saving: boolean }) {
  const set = <K extends keyof StudentProfile>(k: K, v: StudentProfile[K]) => onChange({ ...profile, [k]: v });
  const toggleExam = (e: string) => {
    if (e === "None") return set("qualified_exams", ["None"]);
    const cur = profile.qualified_exams.filter((x) => x !== "None");
    const next = cur.includes(e) ? cur.filter((x) => x !== e) : [...cur, e];
    set("qualified_exams", next.length ? next : ["None"]);
  };
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <Button type="button" variant="outline" className="w-full border-dashed border-accent" onClick={() => onChange(DEMO_PROFILE)}>
        ⚡ Load Demo Student (12th PCM Unmarried)
      </Button>
      <Section title="Personal">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="full_name">Full Name</Label>
          <Input id="full_name" required value={profile.full_name} onChange={(e) => set("full_name", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dob">Date of Birth</Label>
          <Input id="dob" type="date" required value={profile.dob} onChange={(e) => set("dob", e.target.value)} />
        </div>
        <Pick id="gender" label="Gender" value={profile.gender} options={["Male", "Female", "Other"]} onChange={(v) => set("gender", v)} />
        <Pick id="marital" label="Marital Status" value={profile.marital_status} options={["Unmarried", "Married"]} onChange={(v) => set("marital_status", v)} />
        <Pick id="category" label="Category" value={profile.category} options={CATEGORIES} onChange={(v) => set("category", v)} />
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <Checkbox checked={profile.is_pwd} onCheckedChange={(c) => set("is_pwd", c === true)} /> Person with Disability (PwD)
        </label>
        <div className="sm:col-span-2">
          <Pick id="state" label="Domicile State / UT" value={profile.domicile_state} options={STATES} onChange={(v) => set("domicile_state", v)} />
        </div>
      </Section>
      <Section title="Education">
        <Pick id="qual" label="Highest Qualification" value={profile.highest_qualification} options={QUALIFICATIONS} onChange={(v) => set("highest_qualification", v)} />
        <Pick id="stream" label="Stream" value={profile.stream} options={STREAMS} onChange={(v) => set("stream", v)} />
        <div className="space-y-1.5">
          <Label htmlFor="pct">Percentage</Label>
          <Input id="pct" type="number" min={0} max={100} step="0.01" value={profile.percentage ?? ""} onChange={(e) => set("percentage", e.target.value === "" ? null : Number(e.target.value))} />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <Checkbox checked={profile.is_final_year} onCheckedChange={(c) => set("is_final_year", c === true)} /> Final Year student
        </label>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Qualified Exams</Label>
          <div className="flex flex-wrap gap-2">
            {EXAMS.map((e) => {
              const on = profile.qualified_exams.includes(e);
              return (
                <button key={e} type="button" aria-pressed={on} onClick={() => toggleExam(e)}
                  className={`rounded-full border px-3 py-1 text-sm transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}>
                  {e}
                </button>
              );
            })}
          </div>
        </div>
      </Section>
      <Button type="submit" size="lg" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save & Find My Forms →"}</Button>
    </form>
  );
}
