import type { ValueType } from "~/types/gauge-data";

type ParseOptions = {
    delimiter?: string;        // character that separates fields (overridden by wrapper)
    header?: boolean;          // treat first row as header and return objects if true
    trim?: boolean;            // trim whitespace from each field
    skipEmptyLines?: boolean;  // ignore empty rows
};

function finalizeField(f: string, quoted: boolean, trim: boolean = true): ValueType {
    const raw = trim ? f.trim() : f;
    // If field was quoted, always return string (even empty string)
    if (quoted) return raw;
    // Unquoted empty -> null
    if (raw === '') return null;
    // Unquoted numeric -> number
    const isNumber = (s: string) => /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s);
    if (isNumber(raw)) {
        const n = Number(raw);
        return Number.isFinite(n) ? n : raw;
    }
    // Otherwise string
    return raw;
}

function parseDelimited(text: string, delimiter: string, opts: ParseOptions = {}): ValueType[][] {
    const { trim = true, skipEmptyLines = true, header = false } = opts;
    const rows: ValueType[][] = [];
    let row: ValueType[] = [];
    let field = '';
    let inQuotes = false;
    let fieldQuoted = false;
    
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];

        if (ch === '"') {
            // If we're in quotes and next is also a quote, it's an escaped quote
            if (inQuotes && text[i + 1] === '"') {
                field += '"';
                i++; // skip the escaped quote
            } else {
                // If starting a quoted field (quote appears at field start), mark it
                if (!inQuotes && field === '') fieldQuoted = true;
                inQuotes = !inQuotes;
            }
            continue;
        }

        if (!inQuotes && ch === delimiter) {
            row.push(finalizeField(field, fieldQuoted, trim));
            field = '';
            fieldQuoted = false;
            continue;
        }

        if (!inQuotes && (ch === '\n' || ch === '\r')) {
            // Handle CRLF
            if (ch === '\r' && text[i + 1] === '\n') i++;
            row.push(finalizeField(field, fieldQuoted));
            field = '';
            fieldQuoted = false;
            // push row if not empty or if we keep empty lines
            if (!(skipEmptyLines && row.length === 1 && row[0] === null)) {
                rows.push(row);
            }
            row = [];
            continue;
        }

        field += ch;
    }

    // push last field/row if any
    if (inQuotes) {
        // Unterminated quote: treat as-is (still push)
    }
    if (field !== '' || row.length > 0) {
        row.push(finalizeField(field, fieldQuoted));
        if (!(skipEmptyLines && row.length === 1 && row[0] === null)) rows.push(row);
    }

    return rows;
}

function buildRecordObject(rows: ValueType[][]): Record<string, ValueType>[] {
    const [first, ...rest] = rows;
    if (!first) return [];
    const headers = first;

    return rest.map(r => {
        const obj: Record<string, ValueType> = {};
        for (let i = 0; i < headers.length; i++) {
            let h = headers[i] ?? `col${i}`;
            h = typeof h === 'string' ? h : String(h);
            const value = r[i];
            obj[h] = value === undefined ? null : value;
        }
        return obj;
    });
}

/**
 * Parse TSV text.
 * If options.header is true (default), returns Array<Record<string,string>> where keys are header names.
 * Otherwise returns string[][] (rows of fields).
 */
export function parseTSV(input: string, options: ParseOptions = { header: true, trim: true, skipEmptyLines: true }): ValueType[][] | Record<string, ValueType>[] {
    const delimiter = options.delimiter ?? '\t';
    const rows = parseDelimited(input, delimiter, options);
    if (options.header) return buildRecordObject(rows);
    return rows;
}

/**
 * Parse CSV text.
 * If options.header is true (default), returns Array<Record<string,string>> where keys are header names.
 * Otherwise returns string[][] (rows of fields).
 */
export function parseCSV(input: string, options: ParseOptions = { header: true, trim: true, skipEmptyLines: true }): ValueType[][] | Record<string, ValueType>[] {
    const delimiter = options.delimiter ?? ',';
    const rows = parseDelimited(input, delimiter, options);
    if (options.header) return buildRecordObject(rows);
    return rows;
}