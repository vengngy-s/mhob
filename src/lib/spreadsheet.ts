import readExcelFile from 'read-excel-file/browser';
import writeExcelFile from 'write-excel-file/browser';
import Papa from 'papaparse';
import { matchSheetName, SHEETS, SHEET_NAMES, TEMPLATE_EXAMPLE, type Cell, type RawSheets } from '../../shared/importer';

const MAX_BYTES = 10 * 1024 * 1024;

export async function readFiles(files: File[]): Promise<{ sheets: RawSheets; ignored: string[] }> {
  const sheets: RawSheets = {};
  const ignored: string[] = [];
  const add = (name: string, rows: Cell[][]) => {
    const target = matchSheetName(name);
    if (!target || sheets[target]) ignored.push(name);
    else sheets[target] = rows;
  };
  for (const file of files) {
    if (file.size > MAX_BYTES) throw new Error(`${file.name} is over 10 MB. Split it into smaller files.`);
    if (/\.csv$/i.test(file.name)) {
      const text = new TextDecoder('utf-8').decode(await file.arrayBuffer());
      if (text.includes('\uFFFD')) throw new Error(`${file.name} is not saved as UTF-8, so the Khmer text would be damaged. In Excel, save it as "CSV UTF-8".`);
      add(file.name, Papa.parse<string[]>(text.replace(/^\uFEFF/, ''), { skipEmptyLines: 'greedy' }).data);
    } else if (/\.xlsx$/i.test(file.name)) {
      const book = await readExcelFile(file).catch(() => { throw new Error(`${file.name} could not be opened. Check that it is a normal Excel file without a password.`); });
      for (const s of book) add(s.sheet, s.data as Cell[][]);
    } else {
      throw new Error(`${file.name} is not supported. Use .xlsx or .csv. For an old .xls file, open it in Excel and save it as .xlsx.`);
    }
  }
  return { sheets, ignored };
}

function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

export async function downloadTemplate() {
  const book = SHEET_NAMES.map((name) => ({
    sheet: name,
    data: [
      SHEETS[name].map((c) => ({ value: c.key, fontWeight: 'bold' as const })),
      ...TEMPLATE_EXAMPLE[name].map((row) => row.map((v) => (v === '' || v == null ? null : { value: v as string | number }))),
    ],
    columns: SHEETS[name].map(() => ({ width: 22 })),
  }));
  save(await writeExcelFile(book as any).toBlob(), 'mhob-import-template.xlsx');
}

export function downloadCsvTemplates() {
  for (const name of SHEET_NAMES) {
    // The leading mark tells Excel this is UTF-8, so Khmer opens correctly.
    const csv = '\uFEFF' + Papa.unparse([SHEETS[name].map((c) => c.key), ...TEMPLATE_EXAMPLE[name]]);
    save(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${name}.csv`);
  }
}
