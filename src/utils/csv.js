export function convertToCSV(data, columns) {
  if (!data || data.length === 0) {
    return '';
  }

  const headers = columns || Object.keys(data[0]);
  const csvRows = [];

  csvRows.push(headers.map(h => escapeCSVValue(formatHeader(h))).join(','));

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
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatHeader(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}

export function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateFilename(collectionName) {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0].replace(/:/g, '-');
  return `${collectionName}_${date}_${time}.csv`;
}