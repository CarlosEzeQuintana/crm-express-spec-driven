const { stringify } = require('csv-stringify/sync');

const CSV_COLUMNS = ['id', 'name', 'address', 'salary'];
const EXPORT_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function customersToCsv(rows) {
  const dataRows = rows.map((row) => CSV_COLUMNS.map((col) => row[col]));
  return stringify([CSV_COLUMNS, ...dataRows], { header: false });
}

function resolveExportFilenameDate(exportDateParam) {
  if (exportDateParam && EXPORT_DATE_PATTERN.test(exportDateParam)) {
    return exportDateParam;
  }
  return new Date().toISOString().slice(0, 10);
}

module.exports = {
  CSV_COLUMNS,
  customersToCsv,
  resolveExportFilenameDate,
};
