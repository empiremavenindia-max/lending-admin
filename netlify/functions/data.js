import { getDb, getCollections } from './utils/db.js';
import { requireAuth, corsHeaders } from './utils/auth.js';
import { buildQuery, buildSort, buildPagination } from './utils/query.js';
import { ObjectId } from 'mongodb';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }

  if (event.httpMethod === 'DELETE') {
    return handleDelete(event);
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

    const { search } = params;
    const sortField = params.sort || '_id';
    const sortOrder = params.order || 'desc';
    const { page, limit, skip } = buildPagination(params.page, params.limit);

    const query = buildQuery(search);
    const sort = buildSort(sortField, sortOrder);

    const [data, totalCount] = await Promise.all([
      collection.find(query).sort(sort).skip(skip).limit(limit).toArray(),
      collection.countDocuments(query)
    ]);

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        data,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasMore: skip + data.length < totalCount
        }
      })
    };
  } catch (error) {
    console.error('Data fetch error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Failed to fetch data' })
    };
  }
};

async function handleDelete(event) {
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
    const collection = params.collection;
    const id = params.id;

    if (!collection || !id) {
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Collection and id are required' })
      };
    }

    const allowedCollections = getCollections();
    if (!allowedCollections.includes(collection)) {
      return {
        statusCode: 403,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Collection not allowed' })
      };
    }

    const db = await getDb();
    const result = await db.collection(collection).deleteOne({ _id: new ObjectId(id) });

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({ deleted: result.deletedCount })
    };
  } catch (error) {
    console.error('Data delete error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Failed to delete data' })
    };
  }
}