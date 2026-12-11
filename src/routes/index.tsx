import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { EMPTY_PROFILE, type StudentProfile } from "@/lib/eligibility";
import { ProfileForm } from "@/components/formradar/ProfileForm";
import { Dashboard } from "@/components/formradar/Dashboard";
import { AuthPanel } from "@/components/formradar/AuthPanel";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FormRadar India — Find forms you're eligible for" },
      { name: "description", content: "Enter your profile once and instantly see every government job, exam and scholarship you can apply for." },
      { property: "og:title", content: "FormRadar India" },
      { property: "og:description", content: "Instant eligibility checks for Indian jobs, exams and scholarships." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const LS = "formradar_guest_profile";

function Index() {
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [view, setView] = useState<"form" | "dash">("form");
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(LS);
    if (raw) {
      try { setProfile({ ...EMPTY_PROFILE, ...(JSON.parse(raw) as Partial<StudentProfile>) }); setView("dash"); } catch { /* ignore */ }
    }
    setReady(true);
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    void supabase.from("student_profiles").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        const p = { ...EMPTY_PROFILE, ...(data as Partial<StudentProfile>) };
        p.qualified_exams = p.qualified_exams?.length ? p.qualified_exams : ["None"];
        setProfile(p); localStorage.setItem(LS, JSON.stringify(p)); setView("dash");
      }
    });
  }, [user]);

  const save = async () => {
    localStorage.setItem(LS, JSON.stringify(profile));
    if (user) {
      setSaving(true);
      const { error } = await supabase.from("student_profiles").upsert({ user_id: user.id, ...profile }, { onConflict: "user_id" });
      setSaving(false);
      if (error) toast.error(`Saved on this device only: ${error.message}`);
      else toast.success("Profile saved to your account");
    }
    setView("dash");
  };

  return (
    <div className="min-h-screen font-sans">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
          <button onClick={() => setView("form")} className="flex min-w-0 items-center gap-2 text-left">
            <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-primary">
              <span className="absolute size-8 animate-ping rounded-full bg-accent opacity-30" />
              <span className="size-2.5 rounded-full bg-accent" />
            </span>
            <span className="truncate font-display text-lg font-bold">FormRadar <span className="text-accent">India</span></span>
          </button>
          {user ? (
            <Button size="sm" variant="ghost" onClick={() => void supabase.auth.signOut()}>Sign out</Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setShowAuth((s) => !s)}>{showAuth ? "Close" : "Sign in"}</Button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        {!user && showAuth && <AuthPanel onDone={() => setShowAuth(false)} />}
        <p className="text-xs text-muted-foreground">{user ? `Signed in as ${user.email}` : "Guest mode · your profile is saved on this device"}</p>
        <div className="grid grid-cols-2 rounded-lg bg-muted p-1 text-sm font-medium">
          {(["form", "dash"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={`rounded-md py-2 ${view === v ? "bg-card shadow-sm" : "text-muted-foreground"}`}>
              {v === "form" ? "1. My Profile" : "2. Eligible Forms"}
            </button>
          ))}
        </div>
        {!ready ? null : view === "form" ? (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold">Your Master Profile</h1>
              <p className="text-sm text-muted-foreground">Fill once. We check every open form against age limits, category relaxations, qualification and domicile.</p>
            </div>
            <ProfileForm profile={profile} onChange={setProfile} onSubmit={() => void save()} saving={saving} />
          </>
        ) : (
          <Dashboard profile={profile} onEdit={() => setView("form")} />
        )}
      </main>
    </div>
  );
}
