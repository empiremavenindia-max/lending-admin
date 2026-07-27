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

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      user: {
        email: authResult.decoded.email,
        role: authResult.decoded.role
      }
    })
  };
};