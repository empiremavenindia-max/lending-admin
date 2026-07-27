import { MongoClient } from 'mongodb';

let cachedClient = null;

export async function getDb() {
  if (cachedClient) {
    return cachedClient.db(process.env.MONGODB_DB || 'test');
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  cachedClient = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  await cachedClient.connect();
  return cachedClient.db(process.env.MONGODB_DB || 'test');
}

export async function closeDb() {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
  }
}

export function getCollections() {
  const collections = process.env.COLLECTIONS || 'users,orders,products';
  return collections.split(',').map(c => c.trim()).filter(Boolean);
}