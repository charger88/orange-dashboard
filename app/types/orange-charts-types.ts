import type { ValueType } from "~/types/gauge-data";

export interface OrangeChartInstance {
  toString: (view?: { width: number, height: number }) => string,
  render: (containerId: string, options: { width?: number; height?: number, diameter?: number, fair?: boolean, label?: number  }) => void;
  setDataCallback: (event: string, callback: (e: MouseEvent, data?: { property: string, value: ValueType, row: { [k: string]: ValueType } }) => void) => OrangeChartInstance;
}
