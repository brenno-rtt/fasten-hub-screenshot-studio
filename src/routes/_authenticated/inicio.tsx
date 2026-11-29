import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/inicio")({
  beforeLoad: ({ context }) => {
    throw redirect({ to: context.isAdmin ? "/admin" : "/app", replace: true });
  },
});
