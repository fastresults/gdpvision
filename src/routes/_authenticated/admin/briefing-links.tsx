import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/briefing-links")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/proposals" });
  },
  component: () => null,
});