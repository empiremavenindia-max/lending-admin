import './NotificationBadge.css';

export default function NotificationBadge({ count, onDismiss }) {
  if (count === 0) return null;

  return (
    <div className="notification-badge">
      <span className="notification-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 01-3.46 0" />
        </svg>
      </span>
      <span className="notification-count">
        {count > 99 ? '99+' : count}
      </span>
      <span className="notification-label">new</span>
      <button className="dismiss-button" onClick={onDismiss} title="Refresh to see new data">
        Refresh
      </button>
    </div>
  );
}