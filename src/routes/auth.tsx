import { SocialSignIn } from "@/components/store/social-sign-in";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { StoreShell } from "@/components/store/store-shell";
import { storeQuery, pageHead } from "@/lib/store-query";
import { useStore } from "@/components/store/store-provider";
export const Route = createFileRoute("/auth")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Sign in", "Sign in or create your LUXE LIVING customer account."),
  component: Auth,
});
function Auth() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const navigate = useNavigate();
  const store = useStore();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setFeedback("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setFeedback("If that email has an account, a password-reset link is on its way.");
      } else if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: String(form.get("name") ?? "") },
          },
        });
        if (error) throw error;
        setFeedback("Check your email to confirm your account before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/account" });
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <StoreShell>
      <div className="page-width section-space">
        <div className="mx-auto max-w-md">
          <p className="eyebrow text-muted-foreground text-center">Your LUXE LIVING</p>
          <h1 className="page-title mt-3 text-center">
            {mode === "register"
              ? "Make yourself at home."
              : mode === "forgot"
                ? "A fresh start."
                : "Welcome home."}
          </h1>
          {store.user ? (
            <div className="mt-10 text-center">
              <p className="text-sm">You’re signed in.</p>
              <Button variant="editorial" className="mt-5" asChild>
                <Link to="/account">My account</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-8 flex justify-center gap-2">
                <Button
                  variant={mode === "login" ? "secondary" : "ghost"}
                  onClick={() => {
                    setMode("login");
                    setFeedback("");
                  }}
                >
                  Sign in
                </Button>
                <Button
                  variant={mode === "register" ? "secondary" : "ghost"}
                  onClick={() => {
                    setMode("register");
                    setFeedback("");
                  }}
                >
                  Create account
                </Button>
              </div>
              {mode !== "forgot" && <SocialSignIn />}
              <form onSubmit={submit} className="mt-6 space-y-5">
                {mode === "register" && (
                  <label className="block">
                    <span className="form-label">Full name</span>
                    <input
                      name="name"
                      className="form-field"
                      required
                      maxLength={100}
                      autoComplete="name"
                    />
                  </label>
                )}
                <label className="block">
                  <span className="form-label">Email address</span>
                  <input
                    type="email"
                    name="email"
                    className="form-field"
                    required
                    maxLength={255}
                    autoComplete="email"
                  />
                </label>
                {mode !== "forgot" && (
                  <label className="block">
                    <span className="form-label">Password</span>
                    <input
                      type="password"
                      name="password"
                      className="form-field"
                      required
                      minLength={8}
                      autoComplete={mode === "register" ? "new-password" : "current-password"}
                    />
                  </label>
                )}
                {feedback && (
                  <p role="status" className="text-sm leading-6">
                    {feedback}
                  </p>
                )}
                <Button variant="editorial" className="h-11 w-full" type="submit" disabled={busy}>
                  {busy
                    ? "Please wait…"
                    : mode === "register"
                      ? "Create account"
                      : mode === "forgot"
                        ? "Send reset link"
                        : "Sign in"}
                </Button>
              </form>
              <Button
                variant="link"
                className="mt-4 px-0"
                onClick={() => {
                  setMode("forgot");
                  setFeedback("");
                }}
              >
                Forgot your password?
              </Button>
            </>
          )}
        </div>
      </div>
    </StoreShell>
  );
}
