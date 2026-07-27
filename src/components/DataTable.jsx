import { useState } from 'react';
import './DataTable.css';

export default function DataTable({ data, loading, sortField, sortOrder, onSort, onDelete }) {
  const [selectedRows, setSelectedRows] = useState([]);
  const [modalRow, setModalRow] = useState(null);

  if (loading && data.length === 0) {
    return (
      <div className="data-table-container">
        <div className="table-loading">Loading data...</div>
      </div>
    );
  }

  if (!loading && data.length === 0) {
    return (
      <div className="data-table-container">
        <div className="table-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p>No records found</p>
        </div>
      </div>
    );
  }

  const columns = Object.keys(data[0]);

  const formatValue = (value) => {
    if (value === null || value === undefined) {
      return <span className="null-value">null</span>;
    }
    if (typeof value === 'boolean') {
      return value ? 'true' : 'false';
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  };

  const toggleSelectAll = () => {
    if (selectedRows.length === data.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(data.map((_, i) => i));
    }
  };

  const toggleRow = (index) => {
    setSelectedRows(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedRows.length > 0 && onDelete) {
      onDelete(selectedRows);
      setSelectedRows([]);
    }
  };

  return (
    <>
      {selectedRows.length > 0 && onDelete && (
        <div className="delete-bar">
          <span>{selectedRows.length} selected</span>
          <button className="delete-btn" onClick={handleDeleteSelected}>Delete Selected</button>
        </div>
      )}
      <div className="data-table-container">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th className="checkbox-col">
                  <input type="checkbox" checked={selectedRows.length === data.length} onChange={toggleSelectAll} />
                </th>
                {columns.map((column) => (
                  <th key={column} onClick={() => onSort(column)}>
                    {column}
                    <span className={`sort-indicator ${sortField === column ? sortOrder : ''}`} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={columns.length + 1} className="table-loading">
                    Loading...
                  </td>
                </tr>
              )}
              {data.map((row, index) => (
                <tr key={index} className={selectedRows.includes(index) ? 'selected' : ''}>
                  <td className="checkbox-col">
                    <input type="checkbox" checked={selectedRows.includes(index)} onChange={() => toggleRow(index)} />
                  </td>
                  {columns.map((column) => (
                    <td key={column} title={formatValue(row[column])} onClick={() => setModalRow(row)}>
                      {formatValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalRow && (
        <div className="modal-overlay" onClick={() => setModalRow(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Row Details</h3>
              <button className="modal-close" onClick={() => setModalRow(null)}>×</button>
            </div>
            <div className="modal-body">
              {columns.map(column => (
                <div key={column} className="modal-field">
                  <label>{column}</label>
                  <span>{formatValue(modalRow[column])}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}