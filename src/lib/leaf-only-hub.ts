import { Outlet, useRouterState } from "@tanstack/react-router";
import { createElement, type ComponentType } from "react";

/** A hub owns its exact route, while deeper matches own their own page body. */
export function LeafOnlyHub({ routeId, hub }: { routeId: string; hub: ComponentType }) {
  const isLeaf = useRouterState({
    select: (state) => state.matches.at(-1)?.routeId === routeId,
  });
  return isLeaf ? createElement(hub) : createElement(Outlet);
}
