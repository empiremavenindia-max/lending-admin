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
    const params = event.queryStringParameters || {};
    const collectionName = params.collection;

    if (!collectionName) {
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Collection name is required' })
      };
    }

    const allowedCollections = getCollections();
    if (!allowedCollections.includes(collectionName)) {
      return {
        statusCode: 403,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Collection not allowed' })
      };
    }

    const db = await getDb();
    const collection = db.collection(collectionName);

    const latestTimestamp = params.since;
    let query = {};

    if (latestTimestamp) {
      const sinceDate = new Date(latestTimestamp);
      if (!isNaN(sinceDate.getTime())) {
        query._id = { $gt: require('mongodb').ObjectId.createFromTime(Math.floor(sinceDate.getTime() / 1000)) };
      }
    }

    const count = await collection.countDocuments(query);
    const latest = await collection.findOne({}, { sort: { _id: -1 } });

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        hasNew: count > 0,
        newCount: count,
        latestId: latest ? String(latest._id) : null,
        latestTimestamp: latest ? (latest.createdAt || latest.updatedAt || latest._id.getTimestamp()).toISOString() : null
      })
    };
  } catch (error) {
    console.error('Poll error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Failed to check for new data' })
    };
  }
};