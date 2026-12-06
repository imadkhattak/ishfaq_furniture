import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StoreShell } from "@/components/store/store-shell";
import { Button } from "@/components/ui/button";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/reset-password")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Reset your password", "Set a new password for your LUXE LIVING account."),
  component: Reset,
});
function Reset() {
  const [valid, setValid] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    setValid(recovery);
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== form.get("confirm")) {
      setMessage("The passwords do not match.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error?.message ?? "Your password has been updated.");
    setBusy(false);
  }
  return (
    <StoreShell>
      <div className="page-width section-space">
        <div className="mx-auto max-w-md">
          <h1 className="page-title">A fresh start.</h1>
          {valid ? (
            <form onSubmit={submit} className="mt-8 space-y-5">
              <label className="block">
                <span className="form-label">New password</span>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  className="form-field"
                />
              </label>
              <label className="block">
                <span className="form-label">Confirm password</span>
                <input
                  name="confirm"
                  type="password"
                  required
                  minLength={8}
                  className="form-field"
                />
              </label>
              <Button variant="editorial" disabled={busy}>
                {busy ? "Saving…" : "Set new password"}
              </Button>
            </form>
          ) : (
            <p className="mt-8 text-sm text-muted-foreground">
              Open the password-reset link in your email to set a new password.
            </p>
          )}
          <p role="status" className="mt-5 text-sm">
            {message}
          </p>
        </div>
      </div>
    </StoreShell>
  );
}
