import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { SECTORS, checkEligibility, daysLeft, todayISO, type Opportunity, type StudentProfile } from "@/lib/eligibility";

const TABS = ["All", ...SECTORS] as const;

export function Dashboard({ profile, onEdit }: { profile: StudentProfile; onEdit: () => void }) {
  const [tab, setTab] = useState<string>("All");
  const [showAll, setShowAll] = useState(false);
  const q = useQuery({
    queryKey: ["opportunities", todayISO()],
    queryFn: async () => {
      const { data, error } = await supabase.from("opportunities").select("*").gte("last_date", todayISO()).order("last_date");
      if (error) throw new Error(error.message);
      return (data ?? []) as Opportunity[];
    },
  });
  const results = useMemo(() => (q.data ?? []).map((o) => ({ o, r: checkEligibility(o, profile) })), [q.data, profile]);
  const inTab = results.filter((x) => tab === "All" || x.o.sector === tab);
  const shown = inTab.filter((x) => showAll || x.r.eligible);
  const eligibleCount = results.filter((x) => x.r.eligible).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-primary p-4 text-primary-foreground">
        <div className="min-w-0">
          <p className="truncate text-sm opacity-80">{profile.full_name || "Student"} · {profile.highest_qualification} {profile.stream} · {profile.category}</p>
          <p className="font-display text-2xl font-bold">{q.isLoading ? "Scanning…" : `${eligibleCount} forms you can apply for`}</p>
        </div>
        <Button size="sm" variant="secondary" onClick={onEdit}>Edit profile</Button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${tab === t ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:bg-muted"}`}>
            {t}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Also show forms I'm not eligible for
      </label>

      {q.isError && <p className="rounded-lg border border-destructive p-4 text-sm text-destructive">Couldn't load opportunities: {q.error.message}</p>}
      {q.isLoading && <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />)}</div>}
      {q.isSuccess && shown.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">No matching open forms in this section right now.</p>
      )}

      <div className="space-y-3">
        {shown.map(({ o, r }) => {
          const d = daysLeft(o.last_date);
          return (
            <article key={String(o.id)} className={`rounded-xl border bg-card p-4 ${r.eligible ? "border-border" : "border-border opacity-70"}`}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{o.sector}{o.sub_category ? ` · ${o.sub_category}` : ""}</p>
                  <h3 className="font-display text-lg font-bold leading-tight">{o.title}</h3>
                  {o.organization && <p className="text-sm text-muted-foreground">{o.organization}</p>}
                </div>
                <div className={`shrink-0 rounded-lg px-2.5 py-1 text-center ${d <= 7 ? "bg-destructive text-destructive-foreground" : "bg-secondary text-secondary-foreground"}`}>
                  <p className="font-display text-xl font-bold leading-none">{d}</p>
                  <p className="text-[10px] uppercase">{d === 1 ? "day left" : "days left"}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {r.eligible && <span className="rounded-full bg-success px-2 py-0.5 text-xs font-semibold text-primary-foreground">Eligible • {r.reasons[0]}</span>}
                {r.eligible && r.reasons.slice(1).map((x) => <span key={x} className="rounded-full bg-success-soft px-2 py-0.5 text-xs text-success">{x}</span>)}
                {!r.eligible && r.failures.map((x) => <span key={x} className="rounded-full border border-destructive px-2 py-0.5 text-xs text-destructive">✕ {x}</span>)}
              </div>
              <dl className="mt-3 grid gap-2 rounded-lg bg-muted p-3 text-xs sm:grid-cols-3">
                <div><dt className="font-semibold">Fee</dt><dd>General/OBC: ₹{o.application_fee_general ?? 0} · SC/ST/Reserved: ₹{o.application_fee_reserved ?? 0}</dd></div>
                <div><dt className="font-semibold">Photo</dt><dd>{o.photo_spec ?? "—"}</dd></div>
                <div><dt className="font-semibold">Signature</dt><dd>{o.signature_spec ?? "—"}</dd></div>
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">Last date: {new Date(o.last_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {o.official_apply_url ? <Button asChild><a href={o.official_apply_url} target="_blank" rel="noreferrer">Official Apply</a></Button> : <Button disabled>Official Apply</Button>}
                {o.notification_pdf_url ? <Button asChild variant="outline"><a href={o.notification_pdf_url} target="_blank" rel="noreferrer">Notification PDF</a></Button> : <Button variant="outline" disabled>Notification PDF</Button>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
