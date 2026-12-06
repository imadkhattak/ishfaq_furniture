import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StoreShell } from "@/components/store/store-shell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/store-provider";
import { storeQuery, pageHead } from "@/lib/store-query";
import { toast } from "sonner";
export const Route = createFileRoute("/account")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Your account", "Manage your LUXE LIVING profile and saved furniture."),
  component: Account,
});
function Account() {
  const store = useStore();
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!store.user) return;
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: String(form.get("name") ?? "") })
      .eq("id", store.user.id);
    if (error) toast.error("Your profile could not be saved.");
    else {
      await supabase.auth.updateUser({ data: { display_name: String(form.get("name") ?? "") } });
      toast.success("Profile saved");
    }
    setBusy(false);
  }
  return (
    <StoreShell>
      <div className="page-width section-space">
        <p className="eyebrow text-muted-foreground">Your personal space</p>
        <h1 className="page-title mt-3">Welcome home.</h1>
        {!store.ready ? (
          <p className="mt-8">Loading your account…</p>
        ) : !store.user ? (
          <div className="mt-8">
            <p className="text-sm text-muted-foreground">
              Sign in to keep your wishlist and bag with your account.
            </p>
            <Button variant="editorial" className="mt-5" asChild>
              <Link to="/auth">Sign in or create an account</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <form onSubmit={save} className="max-w-md space-y-5">
              <h2 className="text-3xl">Your profile</h2>
              <label className="block">
                <span className="form-label">Display name</span>
                <input
                  className="form-field"
                  name="name"
                  defaultValue={String(store.user.user_metadata["display_name"] ?? "")}
                  required
                  maxLength={100}
                />
              </label>
              <p className="text-sm text-muted-foreground">{store.user.email}</p>
              <Button variant="editorial" disabled={busy}>
                {busy ? "Saving…" : "Save profile"}
              </Button>
            </form>
            <div>
              <h2 className="text-3xl">Your saved pieces</h2>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="outline" asChild>
                  <Link to="/wishlist">Wishlist ({store.wishlist.length})</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/cart">Shopping bag ({store.cart.length})</Link>
                </Button>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Orders will appear here once checkout is enabled.
              </p>
              <Button variant="link" className="mt-6 px-0" onClick={() => void store.signOut()}>
                Sign out
              </Button>
            </div>
          </div>
        )}
      </div>
    </StoreShell>
  );
}
