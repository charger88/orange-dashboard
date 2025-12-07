import { useParams } from "react-router";
import { DashboardView } from "~/features/dashboard/dashboard-view";
import { loadDashboardConfig } from "~/data-providers/configs-provider";
import { DashboardConfigError } from "~/features/dashboard/dashboard-config-error";
import { DashboardGaugeView } from "~/features/dashboard/dashboard-gauge-view";
import { useEffect, useState } from "react";
import { LoaderSpinner } from "~/components/loading-spinner";

export default function DashboardViewRoute() {
  const { id, gaugeNumber } = useParams();
  const [config, setConfig] = useState<Awaited<ReturnType<typeof loadDashboardConfig>> | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id) {
      setError(new Error('ID is not provided'));
      return;
    }

    setConfig(null);
    setError(null);

    loadDashboardConfig(id)
      .then(setConfig)
      .catch(setError);
  }, [id]);

  if (error) throw error;
  if (!config) return <LoaderSpinner />;

  const gn = gaugeNumber ? parseInt(gaugeNumber) : undefined;
  if (gn) return <DashboardGaugeView id={id!} config={config} gaugeNumber={gn} />;
  return <DashboardView id={id!} config={config} />;
}

export function ErrorBoundary() {
  return <DashboardConfigError />;
}
