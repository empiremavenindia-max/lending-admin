import bcrypt from 'bcryptjs';
import { generateToken, corsHeaders } from './utils/auth.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;

function getAdminPasswordHash() {
  if (ADMIN_PASSWORD_HASH) {
    return ADMIN_PASSWORD_HASH;
  }
  const plainPassword = process.env.ADMIN_PASSWORD || 'changeme123';
  return bcrypt.hashSync(plainPassword, 10);
}

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { email, password } = JSON.parse(event.body || '{}');

    if (!email || !password) {
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Email and password are required' })
      };
    }

    if (email !== ADMIN_EMAIL) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Invalid credentials' })
      };
    }

    const passwordHash = getAdminPasswordHash();
    const isValid = await bcrypt.compare(password, passwordHash);

    if (!isValid) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Invalid credentials' })
      };
    }

    const token = generateToken({
      email,
      role: 'admin',
      loginTime: new Date().toISOString()
    });

    return {
      statusCode: 200,
      headers: {
        ...corsHeaders(),
        'Set-Cookie': `auth_token=${token}; HttpOnly; Path=/; Max-Age=86400; SameSite=Strict`
      },
      body: JSON.stringify({
        success: true,
        token,
        user: { email, role: 'admin' }
      })
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};