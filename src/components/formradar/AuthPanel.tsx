import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

export function AuthPanel({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async (mode: "in" | "up") => {
    setBusy(true);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (res.error) { toast.error(res.error.message); return; }
    if (mode === "up" && !res.data.session) toast.success("Check your email to confirm your account.");
    else { toast.success("Signed in"); onDone(); }
  };
  return (
    <form className="space-y-2 rounded-xl border border-border bg-card p-4" onSubmit={(e) => { e.preventDefault(); void go("in"); }}>
      <p className="text-sm font-medium">Sign in to save your profile to the cloud</p>
      <Input type="email" placeholder="Email" aria-label="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input type="password" placeholder="Password (min 6)" aria-label="Password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" disabled={busy}>Sign in</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void go("up")}>Create account</Button>
      </div>
    </form>
  );
}
