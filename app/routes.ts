import {
  type RouteConfig,
  index,
  route,
  layout,
} from "@react-router/dev/routes";

export default [
  layout("routes/dashboard-layout.tsx", [
    index("routes/dashboard-list.tsx"),
    route("dashboards/:id/:gaugeNumber?", "routes/dashboard-view.tsx"),
  ]),
] satisfies RouteConfig;
