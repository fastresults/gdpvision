// Chief of Staff directive runner. Called by the database (when a plan is
// approved, when a task unlocks others, and by the stalled-run check) with the
// scheduler secret in x-hook-secret. Runs at most one task per call.
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({ directiveId: z.string().uuid() });

export const Route = createFileRoute("/api/public/hooks/directive-run")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyHookRequest, unauthorizedHook } = await import("@/lib/auth/verify-hook.server");
        if (!(await verifyHookRequest(request))) return unauthorizedHook();
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid request" }, { status: 400 });
        const { runDirectiveStep } = await import("@/lib/office/directives/executor.server");
        try {
          const preview = new URL(request.url).hostname.includes("-dev.");
          const result = await runDirectiveStep(parsed.data.directiveId, preview);
          return Response.json({ ok: true, ran: result.ran !== null, finished: result.finished });
        } catch (err) {
          console.error("[directives] runner failed", err);
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
