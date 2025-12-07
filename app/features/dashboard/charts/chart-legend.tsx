import styles from './chart-element.module.css';
import type { SourcesAndColors } from './helpers';

export function ChartLegend({ legend }: { legend: SourcesAndColors }) {
  return (
    <div>
      <ul className='text-xs'>
        {legend.filter(([, color]) => color !== null).map(([key, color]) => (
          <li key={key} className='whitespace-nowrap'><span className={styles.legendColor} style={{ background: color || '' }}></span> {key}</li>
        ))}
      </ul>
    </div>
  );
};
