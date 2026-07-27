# MongoDB Viewer App

A read-only web application for viewing MongoDB data with authentication, search, sort, CSV export, and real-time notifications.

## Features

- **Authentication**: Secure login with JWT tokens
- **Dashboard**: Overview of all 3 collections with record counts
- **Collection Viewer**: Tabbed interface to browse each collection
- **Search**: Filter records across all visible columns
- **Sort**: Click column headers to sort ascending/descending
- **CSV Export**: Export filtered dataset to CSV
- **Real-time Notifications**: Polling-based alerts for new data

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Netlify Functions (Node.js)
- **Database**: MongoDB (Node.js driver)
- **Auth**: JWT tokens with bcrypt password hashing

## Project Structure

```
lending-admin/
├── netlify/
│   └── functions/
│       ├── login.js           # Login endpoint
│       ├── logout.js          # Logout endpoint
│       ├── me.js              # Current user info
│       ├── collections.js     # Fetch collections metadata
│       ├── data.js            # Fetch collection data with search/sort
│       └── poll.js            # Check for new data
├── src/
│   ├── components/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── CollectionView.jsx
│   │   ├── DataTable.jsx
│   │   ├── SearchBar.jsx
│   │   ├── NotificationBadge.jsx
│   │   └── ExportButton.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── usePolling.js
│   ├── utils/
│   │   ├── api.js
│   │   └── csv.js
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── netlify.toml
├── package.json
├── vite.config.js
└── README.md
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=myapp

# Collections to display (comma-separated)
COLLECTIONS=users,orders,products

# Auth - Generate a secure random string
JWT_SECRET=your-secure-random-string-min-32-chars
AUTH_TOKEN_EXPIRY=24h

# Admin credentials (bcrypt hashed in production, plain for dev)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=changeme123
```

### 3. Development

```bash
# Start development server
npm run dev

# Test Netlify functions locally
npm run functions
```

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `MONGODB_DB` | Database name | Yes |
| `COLLECTIONS` | Comma-separated collection names | Yes |
| `JWT_SECRET` | Secret for JWT signing (min 32 chars) | Yes |
| `AUTH_TOKEN_EXPIRY` | Token expiry (e.g., "24h", "7d") | Yes |
| `ADMIN_EMAIL` | Admin login email | Yes |
| `ADMIN_PASSWORD` | Admin login password (hashed) | Yes |

## Netlify Deployment

### Required Environment Variables in Netlify Dashboard

1. Go to Site Settings → Environment Variables
2. Add all variables from the table above
3. For production, hash the admin password using bcrypt

### Deploy

```bash
npm run build
netlify deploy --prod
```

Or connect via GitHub for automatic deployments.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/.netlify/functions/login` | POST | Authenticate user |
| `/.netlify/functions/logout` | POST | Clear session |
| `/.netlify/functions/me` | GET | Get current user |
| `/.netlify/functions/collections` | GET | List collections with counts |
| `/.netlify/functions/data` | GET | Query collection data |
| `/.netlify/functions/poll` | GET | Check for new data |

## Security Notes

- All API endpoints (except login) require valid JWT token
- Passwords are hashed using bcrypt
- JWT tokens expire based on `AUTH_TOKEN_EXPIRY`
- Sensitive config stored in environment variables only
- Read-only: No create, update, or delete operations

## License

MIT