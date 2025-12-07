import { ErrorMessage } from "~/components/error-message";
import type { Route } from "./+types/dashboard-list";
import { Navigate } from "react-router";
import { useMainConfig } from "~/hooks/use-main-config";

export default function DashboardConfigGenerator(props: Route.ComponentProps) {
  const config = useMainConfig();
  if (Object.keys(config.dashboards).length) {
    const firstDashboardKey = Object.keys(config.dashboards)[0];
    return <Navigate to={`/dashboards/${firstDashboardKey}`} />;
  }
  return <ErrorMessage title="There are no configured dashboards" message="Please check your remote config file" />;
}