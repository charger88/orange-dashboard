export type ValueType = string | number | null;

export type GaugeDataRow = {
  [key: string]: ValueType
}

export type GaugeData = GaugeDataRow[]
