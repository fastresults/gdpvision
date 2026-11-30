import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@tanstack/react-start/server";
import { unlockFormOutcome } from "@/lib/site-gate/form";
import { gateSessionConfig, type GateSession } from "@/lib/site-gate/session.server";

// Native form fallback for the homepage gate: works even when client JavaScript
// has not loaded, so a visitor can always unlock with the right password.
export const Route = createFileRoute("/api/site-unlock")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env["SITE_PASSWORD"];
        if (!expected) return new Response("Site password is not configured", { status: 500 });
        const form = await request.formData().catch(() => null);
        const outcome = unlockFormOutcome(form?.get("password") ?? null, expected);
        if (outcome.ok) {
          const session = await useSession<GateSession>(gateSessionConfig());
          await session.update({ unlocked: true });
        }
        return new Response(null, {
          status: 303,
          headers: { Location: outcome.location, "Cache-Control": "no-store" },
        });
      },
    },
  },
});
