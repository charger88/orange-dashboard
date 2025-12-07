import { useCallback, useEffect } from "react";
import { OrangeChartBars } from "orange-charts";
import type { GaugeData } from "~/types/gauge-data";
import type { BarChartSource, ChartConfig } from "~/types/config";
import styles from './chart-element.module.css';
import { saveFile } from "~/utils/helpers";
import useResizeObserver from "~/utils/resize-observer";
import { useChartDetails } from "./chart-details";
import type { OrangeChartInstance } from "~/types/orange-charts-types";
import { DEBOUNCE_MS, DEFAULT_CHART_DIMENSIONS } from "~/constants";
import { applyLabelFormatter, getSources } from "./helpers";
import { ChartLegend } from "./chart-legend";

function buildBarChart(config: ChartConfig, data: GaugeData, id?: string): OrangeChartInstance {
    const chart = new OrangeChartBars(data)
    getSources(config).forEach(([property, color]) => chart.assignSource(property, color));
    const xAxisConfig = applyLabelFormatter(config.xAxis ?? {});
    const yAxisConfig = applyLabelFormatter(config.yAxis ?? {});
    chart.axis("x", xAxisConfig).axis("y", yAxisConfig);
    return chart as OrangeChartInstance;
}

export function BarChartElement({ id, config = {}, data, saveChartTrigger = 0 }: { id: string, config?: ChartConfig, data: GaugeData, saveChartTrigger: number }) {
  let $container: HTMLElement | null;

  const legend = config.showLegend ? getSources(config) : null;
  
  const { configureDetails, DetailsComponent } = useChartDetails(config);

  const buildChart = useCallback(() => {
    $container = document.getElementById(id);
    const width = $container?.offsetWidth || DEFAULT_CHART_DIMENSIONS.width;
    let height = $container?.offsetHeight || DEFAULT_CHART_DIMENSIONS.height;
    if (height > DEFAULT_CHART_DIMENSIONS.height) height--;
    const chart = buildBarChart(config, data, id);
    configureDetails(chart);
    if ($container) $container.innerHTML = "";
    chart.render(id, {
      ...config.renderConfig ?? {}, width, height
    });
  }, [config, data, id, configureDetails])

  useEffect(buildChart, [config, data, id]);

  useEffect(() => {
    if (saveChartTrigger === 0) return;
    const chart = buildBarChart(config, data);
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
      <div className="flex flex-col sm:flex-row h-full">
        <div ref={containerRef} className={styles.gaugeContainer} id={id} />
        { legend && <ChartLegend legend={legend} /> }
      </div>
      <DetailsComponent />
    </>
  );
}
