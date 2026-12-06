import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StoreShell } from "@/components/store/store-shell";
import { Button } from "@/components/ui/button";
import { contactSchema } from "@/lib/contact-schema";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead("Contact us", "Get in touch with the LUXE LIVING team about furniture and your home."),
  component: Contact,
});
function Contact() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      setMessage("Please complete every field with valid details.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("contact_messages").insert(parsed.data);
    setMessage(
      error
        ? "Your message could not be sent. Please try again."
        : "Thank you. Your message has reached our team.",
    );
    if (!error) form.reset();
    setBusy(false);
  }
  return (
    <StoreShell>
      <div className="page-width section-space">
        <p className="eyebrow text-muted-foreground">We’re here for you</p>
        <h1 className="page-title mt-3">Let’s talk about home.</h1>
        <div className="mt-10 grid gap-16 md:grid-cols-2">
          <div>
            <h2 className="text-3xl">A little help, a little inspiration.</h2>
            <p className="mt-5 max-w-md text-sm leading-8 text-muted-foreground">
              Whether you’re choosing your first piece or planning a whole new space, send us a
              note. Our team will receive your message in the store inbox.
            </p>
            <p className="mt-8 text-xs leading-7 text-muted-foreground">
              Business address, phone and opening hours will be published before launch.
            </p>
          </div>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className="form-label">Your name</span>
                <input name="name" className="form-field" required maxLength={100} />
              </label>
              <label>
                <span className="form-label">Email address</span>
                <input name="email" type="email" className="form-field" required maxLength={255} />
              </label>
            </div>
            <label className="block">
              <span className="form-label">Subject</span>
              <input name="subject" className="form-field" required maxLength={150} />
            </label>
            <label className="block">
              <span className="form-label">Your message</span>
              <textarea name="message" className="form-field" required maxLength={5000} rows={6} />
            </label>
            <p role="status" className="text-sm">
              {message}
            </p>
            <Button variant="editorial" type="submit" disabled={busy}>
              {busy ? "Sending…" : "Send message"}
            </Button>
          </form>
        </div>
      </div>
    </StoreShell>
  );
}
