import { Outlet, createFileRoute } from "@tanstack/react-router";

// Only the index route owns the directory body, loader and CollectionPage.
// Detail routes must render their own document instead of inheriting the list.
export const Route = createFileRoute("/districts")({
  component: DistrictsRouteLayout,
});

function DistrictsRouteLayout() {
  return <Outlet />;
}
