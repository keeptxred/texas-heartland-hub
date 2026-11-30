import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/data")({
  component: DataLayout,
});

function DataLayout() {
  return <Outlet />;
}
