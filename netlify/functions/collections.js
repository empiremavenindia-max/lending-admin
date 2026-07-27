import { getDb, getCollections } from './utils/db.js';
import { requireAuth, corsHeaders } from './utils/auth.js';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  const authResult = requireAuth(event);
  if (authResult.error) {
    return {
      statusCode: authResult.statusCode,
      headers: corsHeaders(),
      body: JSON.stringify({ error: authResult.message })
    };
  }

  try {
    const db = await getDb();
    const collectionNames = getCollections();

    const collectionsInfo = await Promise.all(
      collectionNames.map(async (name) => {
        try {
          const count = await db.collection(name).countDocuments();
          const sample = await db.collection(name).findOne({}, {
            projection: { _id: 0 },
            sort: { _id: -1 }
          });

          return {
            name,
            recordCount: count,
            columns: sample ? Object.keys(sample) : [],
            hasData: count > 0
          };
        } catch (err) {
          return {
            name,
            recordCount: 0,
            columns: [],
            hasData: false,
            error: `Collection not found or error: ${err.message}`
          };
        }
      })
    );

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({ collections: collectionsInfo })
    };
  } catch (error) {
    console.error('Collections error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Failed to fetch collections' })
    };
  }
};