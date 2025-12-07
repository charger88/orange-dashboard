import type { ChartConfig, GaugeConfig, GaugeSourceType, TableConfig } from "~/types/config";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GaugeData } from "~/types/gauge-data";
import { parseCSV, parseTSV } from "~/utils/data-parsers";
import { LoaderSpinner } from "~/components/loading-spinner";
import { ErrorMessage } from "~/components/error-message";
import { ChartElement } from "../charts/chart-element";
import { deepMerge } from "~/utils/helpers";
import { IconInline } from "~/components/inline-icon";
import { TableElement } from "../tables/table-element";
import styles from './gauge-container.module.css';
import { useMainConfig } from "~/hooks/use-main-config";
import { prepareUrl } from "~/data-providers/configs-provider";

const CHART_TYPES = ['bar', 'line', 'pie']

type GaugeDataState =
  | { status: "idle" | "loading" }
  | { status: "loaded"; data: GaugeData }
  | { status: "error"; message: string };

export function GaugeContainer({ config, onReady,  fullscreen = false, children }: { config: GaugeConfig, onReady?: () => void, fullscreen?: boolean, children?: React.ReactNode }) {
  const mainConfig = useMainConfig();

  const cancelledRef = useRef(false);
  const [saveChartTrigger, setSaveChartTrigger] = useState(0);
  const [state, setState] = useState<GaugeDataState>({ status: "idle" });
  const [buildingConfig, setBuildingConifg] = useState<boolean>(false);
  const [dataUpdatedAt, setDataUpdatedAt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const builtConfig = useMemo<GaugeConfig>(() => {
    setBuildingConifg(true);
    let c = { ...config };
    if (c.profile) {
      if (!mainConfig.config_profiles || !(c.profile in mainConfig.config_profiles)) {
        throw new Error(`Profile "${c.profile}" is not defined in "config_profiles" of main config`)
      }
      c.config = deepMerge(mainConfig.config_profiles[c.profile], c.config ?? {});
    }
    setTimeout(() => setBuildingConifg(false), 0);
    return c;
  }, [config])

  function parseSourceData(sourceData: string, format: GaugeSourceType): GaugeData {
    if (format === "json") return JSON.parse(sourceData) as GaugeData;
    if (format === "csv") return parseCSV(sourceData) as GaugeData;
    if (format === "tsv") return parseTSV(sourceData) as GaugeData;
    throw new Error("Unknown data format");
  }

  function getDataHeaderValue(headers: Headers): number {
    const lastModified = headers.get('last-modified');
    return (lastModified && Date.parse(lastModified)) || Date.now();
  }

  async function loadData() {
    try {
      setRefreshing(true)
      const res = await fetch(prepareUrl(builtConfig.source.url));
      if (!res.ok) throw new Error('Could not load data');
      const sourceData = await res.text();
      const data = parseSourceData(sourceData, builtConfig.source.type);
      if (!cancelledRef.current) {
        setState({ status: "loaded", data });
        setDataUpdatedAt(getDataHeaderValue(res.headers));
      }
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let refreshInterval: NodeJS.Timeout;
    cancelledRef.current = false;
    setRefreshing(false);
    setState({ status: "idle" });
    (async () => {
      try {
        setState({ status: "loading" });
        await loadData();

        if (!cancelledRef.current) {
          if (builtConfig.source.refresh) {
            refreshInterval = setInterval(() => {
              if (!refreshing) {
                loadData();
              }
            }, builtConfig.source.refresh * 1000);
          }
          onReady && onReady();
        }
      } catch (err) {
        if (!cancelledRef.current) {
          setState({
            status: "error",
            message: err instanceof Error ? err.message : "Unknown error",
          });
        }
      }
    })();

    return () => {
      cancelledRef.current = true;
      if (refreshInterval) clearInterval(refreshInterval)
    };
  }, [config]);

  return (
    <div className={ fullscreen ? 'flex flex-col h-full' : 'flex flex-col h-full bg-bgWorkspace shadow p-4 rounded-md' }>
      <div className="flex mb-4 border-b-border border-b pb-2">
        <div className="flex-grow flex gap-2 justify-center items-center">
          <h1 className="text-lg font-semibold flex-grow">{builtConfig.name}</h1>
          { !refreshing && (dataUpdatedAt > 0) && <div className="text-xs text-comment">{ (new Date(dataUpdatedAt)).toLocaleString() }</div> }
          { refreshing && <div className="text-xs text-comment">...</div> }
          <div className="flex gap-1">
            { (state.status === "loaded") && CHART_TYPES.includes(builtConfig.type) &&
              <button className="text-linkColor hover:text-linkColorHover bg-bgWorkspace" onClick={() => setSaveChartTrigger(saveChartTrigger + 1)}>
                <IconInline name="save" />
              </button>
            }
            { (state.status === "loaded") &&
              <button className="text-linkColor hover:text-linkColorHover bg-bgWorkspace" disabled={refreshing} onClick={() => loadData()}>
                <IconInline name="refresh" />
              </button>
            }
            {children}
          </div>
        </div>
      </div>
      {!buildingConfig &&
      <div className={`${!fullscreen && styles.gaugeContainerSmall} h-full`}>
        { (state.status === "idle" || state.status === "loading") && <LoaderSpinner message="Loading chart data" /> }
        { (state.status === "error") && <ErrorMessage title={'Unable to load gauge data'} message={state.message} /> }
        { (state.status === "loaded") && CHART_TYPES.includes(builtConfig.type) && <ChartElement chartType={builtConfig.type} config={builtConfig.config as ChartConfig} data={state.data} saveChartTrigger={saveChartTrigger} /> }
        { (state.status === "loaded") && (builtConfig.type === 'table') && <TableElement config={builtConfig.config as TableConfig} data={state.data} /> }
      </div>
      }
    </div>
  );
}
