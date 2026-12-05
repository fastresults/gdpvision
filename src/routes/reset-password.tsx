import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SectionHeader } from "@/components/marketing/SectionHeader";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — GDPVision" },
      { name: "description", content: "Set a new password for your authorised GDPVision account using your recovery link." },
      { property: "og:title", content: "Reset password — GDPVision" },
      { property: "og:description", content: "Recover access to your authorised GDPVision workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Supabase parses the recovery token from the URL hash and fires a
  // PASSWORD_RECOVERY event. We wait for it before allowing submit.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    // If arriving with an already-established recovery session, unblock too.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setNotice("Password updated. Redirecting…");
      setTimeout(() => navigate({ to: "/instrument" }), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <MarketingShell>
      <div className="public-card mx-auto my-12 w-[calc(100%_-_2rem)] max-w-lg border border-line-200 bg-surface px-6 py-8 sm:my-20 sm:px-8 sm:py-10">
        <SectionHeader eyebrow="Instrument access" title="Set a new password" />
        {!ready ? (
          <p className="mt-10 text-sm text-ink-500">
            Verifying your reset link… If nothing happens, request a new link from the{" "}
            <Link to="/auth" className="underline underline-offset-4 hover:text-ink-950">
              sign-in page
            </Link>
            .
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-10 space-y-6">
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-ink-500">New password</span>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border-b border-line-200 bg-transparent py-2 text-lg focus:border-ink-950 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-ink-500">Confirm new password</span>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-2 w-full border-b border-line-200 bg-transparent py-2 text-lg focus:border-ink-950 focus:outline-none"
              />
            </label>
            {error && (
              <p className="text-sm text-signal-negative" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="text-sm text-ink-700" role="status">
                {notice}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full py-3 text-sm uppercase tracking-widest disabled:opacity-50"
            >
              {busy ? "Working…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </MarketingShell>
  );
}
