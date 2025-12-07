import { useState, useCallback } from "react";
import styles from './chart-element.module.css';
import type { FormatterConfig } from "~/types/config";
import type { ValueType } from "~/types/gauge-data";
import { formatValue } from "~/utils/value-formatters";
import type { OrangeChartInstance } from "~/types/orange-charts-types";

export type ChartDetailsConfig = {
  message: string | string[],
  formatters?: {[key: string]: FormatterConfig }
}

export type DetailsMessageStatus = { display: 'block' | 'none', x: number, y: number, text: string }

interface ChartDetailsProps {
  showDetails?: ChartDetailsConfig | boolean | object;
}

interface UseChartDetailsReturn {
  configureDetails: (chart: OrangeChartInstance) => void;
  DetailsComponent: () => React.JSX.Element | null;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildDetailsMessage(messageTemplate: string, row: {[key: string]: ValueType}, showDetailsConfig: ChartDetailsConfig): string {
  let mt = messageTemplate;
  for (const key of Object.keys(row)) {
    const re = new RegExp(`\\{${escapeRegExp(key)}\\}`, 'g');
    let value;
    if (showDetailsConfig.formatters && (key in showDetailsConfig?.formatters)) {
      value = formatValue(showDetailsConfig.formatters[key], row[key])
    } else {
      value = `${row[key]}`;
    }
    mt = mt.replace(re, value);
  }
  return mt;
}

function configureDetailsMessage(chart: OrangeChartInstance, showDetailsConfig: ChartDetailsConfig, callback: (data: Partial<DetailsMessageStatus>) => void) {
  const messageTemplate = Array.isArray(showDetailsConfig.message) ? showDetailsConfig.message.join('\n') : showDetailsConfig.message;
  chart.setDataCallback("mouseover", (e, data) => {
    if (!data) return;
    callback({ text: buildDetailsMessage(messageTemplate, data.row ?? data, showDetailsConfig) });
  })
  chart.setDataCallback("mousemove", (e: MouseEvent) => {
    callback({ x: e.pageX, y: e.pageY });
  })
  .setDataCallback("mouseleave", () => {
    callback({ text: '' });
  })
}


export function useChartDetails(config: ChartDetailsProps): UseChartDetailsReturn {
  const [detailsData, setDetailsData] = useState({ x: 0, y: 0, text: '' });

  const updateDetailsData = useCallback((data: Partial<DetailsMessageStatus>) => {
    setDetailsData(prevData => ({ ...prevData, ...data }));
  }, []);

  const configureDetails = useCallback((chart: OrangeChartInstance) => {
    if (config.showDetails) {
      configureDetailsMessage(chart, config.showDetails as ChartDetailsConfig, updateDetailsData);
    }
  }, [config.showDetails, updateDetailsData]);

  const DetailsComponent = () => {
    if (!config.showDetails) return null;

    return (
      <div
        className={styles.details}
        style={{ left: `${detailsData.x}px`, top: `${detailsData.y}px` }}
      >
        {detailsData.text}
      </div>
    );
  };

  return { configureDetails, DetailsComponent };
}
