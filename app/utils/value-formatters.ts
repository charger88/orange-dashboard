import type { FormatterConfig } from "~/types/config";
import type { ValueType } from "~/types/gauge-data";

type FormatterFn = (v: ValueType, ...args: (string | number | object | undefined)[]) => string;

const FORMATTERS = {
  secondsToDateTime: (v: ValueType, locale?: string, options?: Intl.DateTimeFormatOptions): string => {
    if (typeof v !== 'number') {
      throw new Error('Only numbers are allowed for formatter secondsToDateTime');
    }
    return new Date(v * 1000).toLocaleString(locale, options);
  },

  secondsToDate: (v: ValueType, locale?: string, options?: Intl.DateTimeFormatOptions): string => {
    if (typeof v !== 'number') {
      throw new Error('Only numbers are allowed for formatter secondsToDate');
    }
    return new Date(v * 1000).toLocaleDateString(locale, options);
  },

  secondsToTime: (v: ValueType, locale?: string, options?: Intl.DateTimeFormatOptions): string => {
    if (typeof v !== 'number') {
      throw new Error('Only numbers are allowed for formatter secondsToTime');
    }
    return new Date(v * 1000).toLocaleTimeString(locale, options);
  },

  numberValue: (
    v: ValueType,
    multiplier: number = 1,
    postfix: string = '',
    locale?: string,
    options?: Intl.NumberFormatOptions
  ): string => {
    if (typeof v !== 'number') {
      throw new Error('Only numbers are allowed for formatter numberValue');
    }
    return `${(multiplier * v).toLocaleString(locale, options)}${postfix}`;
  },
} as const;

export type FormatterName = keyof typeof FORMATTERS;

export function formatValue(formatterConfig: FormatterConfig, v: ValueType): string {
    const [fn, ...params] = formatterConfig;
    if (!fn) throw new Error('Label function must be defined');
    if (!(fn in FORMATTERS)) throw new Error(`Formatter "${fn}" is not defined`);
    const ff = FORMATTERS[fn as FormatterName] as FormatterFn;
    if (!ff) throw new Error(`Incorrect formatter "${fn}"`);
    return ff(v, ...params);
}
