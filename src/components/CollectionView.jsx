import { useState, useEffect } from 'react';
import DataTable from './DataTable';
import SearchBar from './SearchBar';
import ExportButton from './ExportButton';
import api from '../utils/api';
import './CollectionView.css';

export default function CollectionView({ collection, columns, onRefresh }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ field: '_id', order: 'desc' });

  useEffect(() => {
    fetchData();
  }, [collection]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.getData({
        collection,
        page,
        limit: pagination.limit,
        search,
        sort: sort.field,
        order: sort.order
      });
      setData(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleSort = (field) => {
    const newOrder = sort.field === field && sort.order === 'asc' ? 'desc' : 'asc';
    setSort({ field, order: newOrder });
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchDataWithState(1, search, field, newOrder);
  };

  const handleDelete = async (indices) => {
    const idsToDelete = indices.map(i => data[i]._id).filter(Boolean);
    if (!idsToDelete.length) return;
    if (!window.confirm(`Delete ${idsToDelete.length} record(s)?`)) return;

    try {
      for (const id of idsToDelete) {
        await api.delete(collection, id);
      }
      onRefresh?.();
      fetchData(pagination.page);
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('Failed to delete records');
    }
  };

  const handlePageChange = (newPage) => {
    fetchDataWithState(newPage, search, sort.field, sort.order);
  };

  const fetchDataWithState = async (page, searchTerm, sortField, sortOrder) => {
    setLoading(true);
    try {
      const response = await api.getData({
        collection,
        page,
        limit: pagination.limit,
        search: searchTerm,
        sort: sortField,
        order: sortOrder
      });
      setData(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="collection-view">
      <div className="collection-toolbar">
        <h2>{collection}</h2>
        <div className="toolbar-right">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder={`Search ${collection}...`}
          />
          <ExportButton
            data={data}
            collectionName={collection}
            disabled={data.length === 0}
          />
          <button className="refresh-button" onClick={() => fetchData(pagination.page)} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      <DataTable
        data={data}
        loading={loading}
        sortField={sort.field}
        sortOrder={sort.order}
        onSort={handleSort}
        onDelete={handleDelete}
      />

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-button"
            disabled={pagination.page <= 1}
            onClick={() => handlePageChange(pagination.page - 1)}
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            className="page-button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => handlePageChange(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}

      <div className="collection-stats">
        Showing {data.length} of {pagination.total.toLocaleString()} records
      </div>
    </div>
  );
}