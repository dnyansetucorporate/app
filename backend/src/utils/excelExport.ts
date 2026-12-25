import { Response } from 'express';
import * as XLSX from 'xlsx';

export interface ExcelColumn<T> {
  header: string;
  value: (row: T) => string | number | Date | null | undefined;
  width?: number;
}

/**
 * Builds an .xlsx workbook from rows + column definitions and sends it
 * as a file download.
 */
export const sendExcel = <T>(
  res: Response,
  filename: string,
  sheetName: string,
  columns: ExcelColumn<T>[],
  rows: T[],
): void => {
  const data = [
    columns.map((c) => c.header),
    ...rows.map((row) =>
      columns.map((c) => {
        const v = c.value(row);
        return v === null || v === undefined ? '' : v;
      }),
    ),
  ];

  const sheet = XLSX.utils.aoa_to_sheet(data, { cellDates: true, dateNF: 'dd-mm-yyyy' });
  sheet['!cols'] = columns.map((c) => ({ wch: c.width ?? Math.max(12, c.header.length + 2) }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName.slice(0, 31));

  const buffer: Buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.end(buffer);
};

/** yyyy-mm-dd stamp for export filenames */
export const fileDateStamp = (d: Date = new Date()): string => d.toISOString().slice(0, 10);
