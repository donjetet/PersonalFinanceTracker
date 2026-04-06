import { parse } from 'csv-parse/sync';

export interface CsvRow {
  [key: string]: string;
}

export interface ParsedCsvResult {
  headers: string[];
  rows: CsvRow[];
}

export function parseCsvBuffer(buffer: Buffer): ParsedCsvResult {
  const records = parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as CsvRow[];

  if (records.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = Object.keys(records[0]);
  return { headers, rows: records };
}

export interface ColumnMapping {
  type: string;
  amount: string;
  description: string;
  date: string;
  categoryId: string;
  notes?: string;
}

export interface MappedTransaction {
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  date: string;
  categoryId: string;
  notes?: string;
  _rowIndex: number;
  _error?: string;
}

export function mapCsvRows(
  rows: CsvRow[],
  mapping: ColumnMapping,
): MappedTransaction[] {
  return rows.map((row, i) => {
    try {
      const typeRaw = row[mapping.type]?.toUpperCase();
      const type =
        typeRaw === 'INCOME' || typeRaw === 'INCOME'
          ? 'INCOME'
          : typeRaw === 'EXPENSE'
            ? 'EXPENSE'
            : null;

      if (!type) {
        return { _rowIndex: i, _error: 'Invalid type', type: 'EXPENSE', amount: 0, description: '', date: '', categoryId: mapping.categoryId };
      }

      const amount = parseFloat(row[mapping.amount]);
      if (isNaN(amount) || amount <= 0) {
        return { _rowIndex: i, _error: 'Invalid amount', type: 'EXPENSE', amount: 0, description: '', date: '', categoryId: mapping.categoryId };
      }

      const date = new Date(row[mapping.date]);
      if (isNaN(date.getTime())) {
        return { _rowIndex: i, _error: 'Invalid date', type: 'EXPENSE', amount: 0, description: '', date: '', categoryId: mapping.categoryId };
      }

      return {
        type: type as 'INCOME' | 'EXPENSE',
        amount,
        description: row[mapping.description] || 'Imported',
        date: date.toISOString(),
        categoryId: mapping.categoryId,
        notes: mapping.notes ? row[mapping.notes] : undefined,
        _rowIndex: i,
      };
    } catch {
      return { _rowIndex: i, _error: 'Parse error', type: 'EXPENSE', amount: 0, description: '', date: '', categoryId: mapping.categoryId };
    }
  });
}
