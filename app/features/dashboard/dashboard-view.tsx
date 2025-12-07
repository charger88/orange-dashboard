import type { DashboardConfig, GaugeConfig } from "~/types/config";
import { GaugeContainer } from "~/features/dashboard/gauge/gauge-container";
import { DashboardTitle } from "~/features/dashboard/dashboard-title";
import { Link } from "react-router";
import { IconInline } from "~/components/inline-icon";

export function DashboardView({ id, config }: { id: string, config: DashboardConfig }) {
  return (
    <>
      <DashboardTitle name={config.name} id={id} />
      <div className="flex flex-wrap">
        {config.gauges.map((gcConfig: GaugeConfig, i: number) => (
          <div className="flex-none p-3 max-xl:!w-full" style={{ width: `${gcConfig.width || 100}%` }} key={i}>
            <GaugeContainer config={gcConfig} key={`${id}:${i}`}>
              <Link className="text-linkColor hover:text-linkColorHover bg-bgWorkspace" to={`/dashboards/${id}/${i + 1}`}>
                <IconInline name="expand" />
              </Link>
            </GaugeContainer>
          </div>
        ))}
      </div>
    </>
  );
}
