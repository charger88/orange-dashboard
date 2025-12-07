import type { BarChartSource, ChartConfig, FormatterConfig } from "~/types/config";
import type { ValueType } from "~/types/gauge-data";
import { deepMerge } from "~/utils/helpers";
import { formatValue } from "~/utils/value-formatters";

export function applyLabelFormatter(axisConfig: object): object {
  const config = deepMerge({}, axisConfig);
  if (('label' in config)) {
    if (Array.isArray(config.label)) {
      const labelFunctionConfig = config.label;
      config.label = (v: ValueType): string => {
        return formatValue(labelFunctionConfig as FormatterConfig, v)
      }
    }
  }
  return config;
}

export type SourcesAndColors = [string, string | null][];

export function getSources(config: ChartConfig): SourcesAndColors {
  const s: SourcesAndColors = [];
  if ('sources' in config) {
      (config.sources as BarChartSource[]).forEach(({ property, color }: { property: string, color?: string }) => {
          s.push([property, color ?? null]);
      })
  }
  return s;
}