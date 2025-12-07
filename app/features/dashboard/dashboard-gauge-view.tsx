import type { DashboardConfig, GaugeConfig } from "~/types/config";
import { GaugeContainer } from "~/features/dashboard/gauge/gauge-container";
import { DashboardTitle } from "~/features/dashboard/dashboard-title";
import { ErrorMessage } from "~/components/error-message";

export function DashboardGaugeView({ id, gaugeNumber, config }: { id: string, gaugeNumber: number, config: DashboardConfig }) {
  const g = config.gauges[gaugeNumber - 1];
  if (!g) return <ErrorMessage title="Gauge not found" message="Gauge is not defined for this dashboard" />
  return (
    <div className="flex flex-col h-full p-3 pt-0">
      <DashboardTitle name={config.name} id={id}> / { g.name || `Gauge #${gaugeNumber}` }</DashboardTitle>
      <div className="bg-bgWorkspace text-workspace p-4 rounded-lg shadow-lg w-full flex-1 mt-3">
        <GaugeContainer config={g} fullscreen={true} />
      </div>
    </div>
  );
}
