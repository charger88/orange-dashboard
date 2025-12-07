import { useRef } from "react";
import type { GaugeData } from "~/types/gauge-data";
import type { ChartConfig } from "~/types/config";
import styles from './chart-element.module.css';
import { BarChartElement } from "./bar-chart-element";
import { PieChartElement } from "./pie-chart-element";
import { LineChartElement } from "./line-chart-element";

export function ChartElement({ chartType, config = {}, data, saveChartTrigger = 0 }: { chartType: string, config?: ChartConfig, data: GaugeData, saveChartTrigger: number }) {
  const idRef = useRef(`chart-${Math.random().toString(36).slice(2, 8)}`);
  return (
    <>
      {(chartType === 'bar') && <BarChartElement config={config} data={data} saveChartTrigger={saveChartTrigger} id={idRef.current} /> }
      {(chartType === 'line') && <LineChartElement config={config} data={data} saveChartTrigger={saveChartTrigger} id={idRef.current} /> }
      {(chartType === 'pie') && <PieChartElement config={config} data={data} saveChartTrigger={saveChartTrigger} id={idRef.current} /> }
      <div id={`${idRef.current}-details`} className={styles.details}></div>
    </>
  );
}
