import type { ValueType } from "~/types/gauge-data"

export type GaugeType = 'bar' | 'line' | 'pie' | 'table'

export type GaugeSourceType = 'tsv' | 'csv' | 'json'

export type BarChartSource = { property: string, color?: string }

export type PieChartSource = { property: string, value: string, mapping?: {[key: string]: string} }

export type ChartConfig = {
    sources?: (BarChartSource | PieChartSource)[],
    xAxis?: object
    yAxis?: object
    showDetails?: object
    showLegend?: boolean
    renderConfig?: object
}

export type FormatterConfig = [string, ...(string | number | object | undefined)[]]

export type ConditionStatus = "positive" | "normal" | "warning" | "negative" | "not-important" | "hidden"

export type TableConfigConditions = {
    column: string,
    value: ValueType,
    status: ConditionStatus
    operator?: "=" | "!=" | "<=" | "<" | ">" | ">="
}

export type TableConfig = {
    columns?: string[],
    conditions?: TableConfigConditions[],
    statusOrder?: ConditionStatus[],
    formatters?: {
        [key: string]: FormatterConfig
    }
}

export type GaugeConfig = {
    width?: number,
    source: {
        type: GaugeSourceType,
        url: string,
        refresh?: number
    },
    type: GaugeType,
    profile?: string,
    config?: ChartConfig | TableConfig,
    name?: string,
}

export type DashboardConfig = {
    gauges: GaugeConfig[],
    name?: string,
}

export type DashboardMainConfig = {
    name: string,
    url: string
}

export type MainConfig = {
    dashboards: {
        [key: string]: DashboardMainConfig
    },
    name?: string,
    config_profiles?: {
        [key: string]: ChartConfig
    }
}