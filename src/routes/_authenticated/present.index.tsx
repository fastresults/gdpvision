import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/present/")({
  beforeLoad: () => {
    throw redirect({ to: "/present/$slot", params: { slot: "1" } });
  },
  component: () => null,
});