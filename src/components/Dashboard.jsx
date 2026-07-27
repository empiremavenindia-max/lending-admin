import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import CollectionView from './CollectionView';
import './Dashboard.css';

export default function Dashboard() {
  const [collections, setCollections] = useState([]);
  const [activeCollection, setActiveCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { logout, user } = useAuth();

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const response = await api.getCollections();
      setCollections(response.collections);
      if (response.collections.length > 0 && !activeCollection) {
        setActiveCollection(response.collections[0].name);
      }
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load collections');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Admin Viewer</h1>
          <span className="user-email">{user?.email}</span>
        </div>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {loading && <div className="loading">Loading collections...</div>}
      {error && <div className="error-message">{error}</div>}

      {!loading && !error && (
        <>
          <div className="collections-tabs">
            {collections.map((collection) => (
              <button
                key={collection.name}
                className={`tab ${activeCollection === collection.name ? 'active' : ''}`}
                onClick={() => setActiveCollection(collection.name)}
              >
                <span className="tab-name">{collection.name}</span>
              </button>
            ))}
          </div>

          {activeCollection && (
            <CollectionView
              collection={activeCollection}
              columns={collections.find(c => c.name === activeCollection)?.columns || []}
              onRefresh={fetchCollections}
            />
          )}
        </>
      )}
    </div>
  );
}