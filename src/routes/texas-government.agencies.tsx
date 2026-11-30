import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/texas-government/agencies")({
  component: AgencyLayout,
});

function AgencyLayout() {
  return <Outlet />;
}
