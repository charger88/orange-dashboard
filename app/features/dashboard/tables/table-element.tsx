import type { GaugeData, GaugeDataRow, ValueType } from "~/types/gauge-data";
import type { ConditionStatus, TableConfig, TableConfigConditions } from "~/types/config";
import { formatValue } from "~/utils/value-formatters";

function checkCondition(value: ValueType, condition: TableConfigConditions): boolean {
  const operator = condition.operator ?? '=';
  if (typeof value !== typeof condition.value) return false;
  if (operator === '=') return (value === condition.value);
  if (operator === '!=') return (value !== condition.value);
  if ((typeof value === 'number') && (typeof condition.value === 'number')) {
    if (operator === '>=') return (value >= condition.value);
    if (operator === '>') return (value > condition.value);
    if (operator === '<') return (value < condition.value);
    if (operator === '<=') return (value <= condition.value);
  }
  return false;
}

function getRowStatus(row: GaugeDataRow, conditions: TableConfigConditions[]): string {
  const condition = conditions.find((condition) => checkCondition(row[condition.column], condition))
  return condition ? condition.status : 'normal';
}

export function TableElement({ config = {}, data }: { config: TableConfig, data: GaugeData }) {
  const columns = config.columns ?? Object.keys(data[0] || [])
  let dataToShow = data.map((row) => {
    const row2 = { ...row };
    row2.___class = ''
    const status = config.conditions ? getRowStatus(row, config.conditions) : 'normal';
    if (status === 'negative') row2.___class = 'text-red-700';
    if (status === 'warning') row2.___class = 'text-orange-600';
    if (status === 'positive') row2.___class = 'text-green-700';
    if (status === 'not-important') row2.___class = 'text-comment';
    if (status === 'hidden') row2.___class = 'HIDDEN';
    row2.___status = status;
    return row2;
  }).filter((row) => row.___class !== 'HIDDEN');
  if (config.statusOrder) {
    dataToShow = dataToShow.sort((a, b): number => {
      if (!config.statusOrder) return 0;
      const posA = (config.statusOrder.indexOf(a.___status as ConditionStatus) + 1) || Infinity;
      const posB = (config.statusOrder.indexOf(b.___status as ConditionStatus) + 1) || Infinity;
      return posA - posB;
    });
  }
  if (config.formatters) {
    dataToShow = dataToShow.map((row) => {
      if (!config.formatters) return row;
      Object.entries(config.formatters).forEach(([key, formatter]) => {
        if (key in row) {
          row[key] = formatValue(formatter, row[key]);
        }
      });
      return row;
    });
  }
  return (
    <div className="relative overflow-x-auto rounded-base">
      <table className="w-full text-sm text-body">
        <thead className="text-sm text-body">
          <tr>
            {columns.map((column) => (
            <th scope="col" className="px-2 py-1 font-medium text-left" key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-neutral-primary border-y-border border-y">
          {dataToShow.map((row, i) => (
            <tr className={`odd:bg-highlightedBColor ${row.___class}`} key={i}>
              {columns.map((column) => (
                <td className="px-2 py-1" key={`${i}:${column}`}>{row[column]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
