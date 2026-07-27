import { convertToCSV, downloadCSV, generateFilename } from '../utils/csv';
import './ExportButton.css';

export default function ExportButton({ data, collectionName, disabled }) {
  const handleExport = () => {
    if (!data || data.length === 0) return;

    const columns = Object.keys(data[0]);
    const csv = convertToCSV(data, columns);
    const filename = generateFilename(collectionName);
    downloadCSV(csv, filename);
  };

  return (
    <button
      className="export-button"
      onClick={handleExport}
      disabled={disabled}
      title="Export visible data to CSV"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="7,10 12,15 17,10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      <span>Export CSV</span>
    </button>
  );
}