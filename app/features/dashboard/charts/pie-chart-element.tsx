import { useEffect } from "react";
import { OrangeChartPie } from "orange-charts";
import type { GaugeData } from "~/types/gauge-data";
import type { ChartConfig, PieChartSource } from "~/types/config";
import styles from './chart-element.module.css';
import { saveFile } from "~/utils/helpers";
import useResizeObserver from "~/utils/resize-observer";
import { useChartDetails } from "./chart-details";
import type { OrangeChartInstance } from "~/types/orange-charts-types";
import { DEBOUNCE_MS, DEFAULT_CHART_DIMENSIONS } from "~/constants";
import { ChartLegend } from "./chart-legend";
import type { SourcesAndColors } from "./helpers";

function getSource(config: ChartConfig): PieChartSource {
  if (!('sources' in config)) throw new Error('Pie chart source is not configured')
  if (config.sources?.length !== 1) throw new Error('Pie chart requires 1 source');
  return config.sources[0] as PieChartSource
}

function buildPieChart(config: ChartConfig, data: GaugeData, id?: string): OrangeChartInstance {
    const chart = new OrangeChartPie(data)
    const source = getSource(config);
    chart.assignSource(source.value, { property: source.property, mapping: source.mapping })
    return chart as OrangeChartInstance;
}

export function PieChartElement({ id, config = {}, data, saveChartTrigger = 0 }: { id: string, config?: ChartConfig, data: GaugeData, saveChartTrigger: number }) {
  let $container: HTMLElement | null;

  let legend: SourcesAndColors | null = null;

  if (config.showLegend) {
    const s = getSource(config);
    if (s.mapping) {
      legend = Object.entries(s.mapping)
    }
  }
  
  const { configureDetails, DetailsComponent } = useChartDetails(config);

  function buildChart() {
    $container = document.getElementById(id);
    let height = $container?.offsetHeight || DEFAULT_CHART_DIMENSIONS.height;
    if (height > DEFAULT_CHART_DIMENSIONS.height) height--;
    const chart = buildPieChart(config, data, id);
    configureDetails(chart);
    if ($container) $container.innerHTML = "";
    chart.render(id, {
      fair: false, ...config.renderConfig ?? {}, diameter: height
    });
  }

  useEffect(buildChart, [config, data, id]);

  useEffect(() => {
    if (saveChartTrigger === 0) return;
    const chart = buildPieChart(config, data);
    saveFile(`chart-${Date.now()}.svg`, chart.toString({ ...DEFAULT_CHART_DIMENSIONS, ...config.renderConfig }), 'image/svg+xml')
  }, [saveChartTrigger])

  const [containerRef, size] = useResizeObserver();

  useEffect(() => {
    const handler = setTimeout(buildChart, DEBOUNCE_MS);
    return () => {
      clearTimeout(handler);
    }
  }, [size])

  return (
    <>
      <div className="flex h-full">
        <div ref={containerRef} className={styles.gaugeContainer} id={id} />
        { legend && <ChartLegend legend={legend} /> }
      </div>
      <DetailsComponent />
    </>
  );
}
