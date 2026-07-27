export function convertToCSV(data, columns) {
  if (!data || data.length === 0) {
    return '';
  }

  const headers = columns || Object.keys(data[0]);
  const csvRows = [];

  csvRows.push(headers.map(h => escapeCSVValue(h)).join(','));

  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) {
        return '';
      }
      if (typeof value === 'object') {
        return escapeCSVValue(JSON.stringify(value));
      }
      return escapeCSVValue(String(value));
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

function escapeCSVValue(value) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function generateCSVFilename(collectionName, timestamp = new Date()) {
  const date = timestamp.toISOString().split('T')[0];
  const time = timestamp.toTimeString().split(' ')[0].replace(/:/g, '-');
  return `${collectionName}_${date}_${time}.csv`;
}