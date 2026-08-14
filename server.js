require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getApiKeyByToken, recordApiUsage, getUserByEmail, createUser, createApiKey, getUserById, getUsers, updateUser, createPasswordReset, verifyPasswordReset, getAdminMetrics, getApiKeysByUserId, revokeApiKey } = require('./db');

const { hash, compare } = bcrypt;
const { verify, sign } = jwt;
const { randomBytes } = crypto;
const { join } = path;

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'omni_api_secret_key_2026_super_secure';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));
app.use(express.static(path.join(__dirname, 'public')));

// Helper: Generate Omni API Key token
function generateOmniToken(tier = 'free') {
  const prefix = tier === 'paid' ? 'omni_pro_' : 'omni_live_';
  return prefix + randomBytes(16).toString('hex');
}

// Helper: JWT Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: 'Unauthorized. No token provided.' });

  verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, error: 'Forbidden. Invalid or expired token.' });
    req.user = user;
    next();
  });
}

// Helper: Tier Quota Limits
function getQuotaLimit(tier) {
  if (tier === 'master' || tier === 'paid') return 50000;
  if (tier === 'pro') return 15000;
  return 1000; // starter or free
}

// Helper: Gateway Key Middleware
function gatewayKeyAuth(req, res, next) {
  const apiKeyToken = req.headers['x-omni-api-key'] || req.query.apiKey;
  if (!apiKeyToken) {
    return res.status(401).json({
      success: false,
      error: 'Missing API key. Please provide X-Omni-API-Key header or ?apiKey= parameter.',
      code: 'ERR_NO_API_KEY'
    });
  }

  const keyRecord = getApiKeyByToken(apiKeyToken);
  if (!keyRecord) {
    return res.status(403).json({
      success: false,
      error: 'Invalid or revoked API Key. Visit Keyra dashboard to generate a valid key.',
      code: 'ERR_INVALID_KEY'
    });
  }

  const quotaLimit = getQuotaLimit(keyRecord.tier);
  if (keyRecord.usageCount >= quotaLimit) {
    return res.status(429).json({
      success: false,
      error: `API Key quota exceeded (${keyRecord.usageCount}/${quotaLimit} calls used). Upgrade your access level tier for higher limits.`,
      code: 'ERR_QUOTA_EXCEEDED'
    });
  }

  // Record usage
  recordApiUsage(apiKeyToken, req.path);
  req.apiKeyRecord = keyRecord;
  res.setHeader('X-RateLimit-Limit', quotaLimit);
  res.setHeader('X-RateLimit-Remaining', quotaLimit - (keyRecord.usageCount + 1));
  next();
}

// ==========================================
// 1. AUTHENTICATION & PROFILE ENDPOINTS
// ==========================================

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, githubProfile, password, avatar } = req.body;

    if (!name || !email || !password || !githubProfile) {
      return res.status(400).json({ success: false, error: 'Name, Email, Password, and GitHub Profile link are required.' });
    }

    // Validate GitHub profile format
    const githubRegex = /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9_-]+\/?$/;
    if (!githubRegex.test(githubProfile.trim())) {
      return res.status(400).json({ success: false, error: 'Please enter a valid GitHub profile URL (e.g. https://github.com/username).' });
    }

    // Check existing
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }

    const hashedPassword = await hash(String(password), 10);
    const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const selectedAvatar = avatar || 'avatar_1';

    const newUser = {
      id: userId,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      githubProfile: githubProfile.trim(),
      password: hashedPassword,
      avatar: selectedAvatar,
      plan: 'free',
      createdAt: new Date().toISOString()
    };

    createUser(newUser);

    // Create default API key
    const defaultKey = {
      id: 'key_' + Date.now(),
      userId,
      name: 'Default Starter Key',
      token: generateOmniToken('free'),
      tier: 'free',
      status: 'active',
      usageCount: 0,
      createdAt: new Date().toISOString()
    };
    createApiKey(defaultKey);

    const token = sign({ id: userId, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: userId,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        githubProfile: newUser.githubProfile,
        avatar: newUser.avatar,
        plan: newUser.plan,
        isFounder: !!(newUser.isFounder || newUser.isAdmin || newUser.role === 'admin'),
        isAdmin: !!(newUser.isAdmin || newUser.isFounder || newUser.role === 'admin'),
        role: newUser.role || ((newUser.isFounder || newUser.isAdmin) ? 'admin' : 'user')
      },
      apiKey: defaultKey
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Login User (supports username or email, and admin/admin123 login)
app.post('/api/auth/login', async (req, res) => {
  try {
    const identifier = String(req.body.email || req.body.username || req.body.identifier || '').toLowerCase().trim();
    const cleanPass = String(req.body.password || '').trim();

    if (!identifier || !cleanPass) {
      return res.status(400).json({ success: false, error: 'Username/Email and password are required.' });
    }

    // Environment-based Admin Authentication
    const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@omniapi.dev').toLowerCase();
    const envAdminPassword = process.env.ADMIN_PASSWORD;

    const isAdminAttempt = (identifier === envAdminEmail || identifier === 'admin') && Boolean(envAdminPassword);

    if (isAdminAttempt && cleanPass === envAdminPassword) {
      let adminUser = getUserByEmail(envAdminEmail) || getUserById('usr_admin_default');
      if (!adminUser) {
        adminUser = {
          id: 'usr_admin_default',
          name: 'Omni System Admin',
          email: envAdminEmail,
          isFounder: true,
          isAdmin: true,
          role: 'admin',
          avatar: 'avatar_cat',
          streakCount: 5,
          githubConnected: true,
          githubUsername: 'admin'
        };
      }
      const token = sign({ id: adminUser.id, email: adminUser.email }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({
        success: true,
        token,
        user: {
          id: adminUser.id,
          name: adminUser.name || 'Omni System Admin',
          email: adminUser.email || envAdminEmail,
          phone: adminUser.phone || '',
          githubProfile: adminUser.githubProfile || '',
          avatar: adminUser.avatar || 'avatar_cat',
          plan: adminUser.plan || 'pro',
          isFounder: true,
          isAdmin: true,
          role: 'admin',
          streakCount: adminUser.streakCount || 5,
          githubConnected: true,
          githubUsername: adminUser.githubUsername || 'admin'
        }
      });
    }

    // Standard User Login Lookup by Email or Username/Name match
    let user = getUserByEmail(identifier) || getUsers().find(u =>
      u.name?.toLowerCase().trim() === identifier ||
      u.githubUsername?.toLowerCase().trim() === identifier
    );

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid username/email or password.' });
    }

    const isValid = await compare(cleanPass, String(user.password || user.passwordHash || ''));

    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid username/email or password.' });
    }

    const token = sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        githubProfile: user.githubProfile,
        avatar: user.avatar,
        plan: user.plan,
        isFounder: !!(user.isFounder || user.isAdmin || user.role === 'admin'),
        isAdmin: !!(user.isAdmin || user.isFounder || user.role === 'admin'),
        role: user.role || ((user.isFounder || user.isAdmin) ? 'admin' : 'user'),
        streakCount: user.streakCount || 1,
        githubConnected: !!user.githubConnected,
        githubUsername: user.githubUsername || null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Social Login Simulation (Google / GitHub)
app.post('/api/auth/social-login', async (req, res) => {
  try {
    const { provider, name, email, avatar, githubProfile } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    // Prevent social login from hijacking founder/admin accounts
    let user = getUserByEmail(cleanEmail);
    if (user && (user.isFounder || user.isAdmin || user.role === 'admin')) {
      // Create or use a social developer profile instead of admin account
      const socialEmail = `social_${cleanEmail}`;
      user = getUserByEmail(socialEmail);
      if (!user) {
        const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
        const hashedPassword = await hash(randomBytes(8).toString('hex'), 10);
        user = {
          id: userId,
          name: name || 'Developer User',
          email: socialEmail,
          phone: '',
          githubProfile: githubProfile || `https://github.com/${cleanEmail.split('@')[0]}`,
          password: hashedPassword,
          avatar: avatar || 'avatar_ninja',
          plan: 'free',
          provider: provider || 'social',
          isFounder: false,
          isAdmin: false,
          role: 'user',
          createdAt: new Date().toISOString()
        };
        createUser(user);
        createApiKey({
          id: 'key_' + Date.now(),
          userId,
          name: `${provider || 'Social'} Starter Key`,
          token: generateOmniToken('free'),
          tier: 'free',
          status: 'active',
          usageCount: 0,
          createdAt: new Date().toISOString()
        });
      }
    } else if (!user) {
      const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const hashedPassword = await hash(randomBytes(8).toString('hex'), 10);
      user = {
        id: userId,
        name: name || 'Developer User',
        email: cleanEmail,
        phone: '',
        githubProfile: githubProfile || `https://github.com/${cleanEmail.split('@')[0]}`,
        password: hashedPassword,
        avatar: avatar || 'avatar_ninja',
        plan: 'free',
        provider: provider || 'social',
        isFounder: false,
        isAdmin: false,
        role: 'user',
        createdAt: new Date().toISOString()
      };
      createUser(user);

      // Create starter key
      createApiKey({
        id: 'key_' + Date.now(),
        userId,
        name: `${provider || 'Social'} Starter Key`,
        token: generateOmniToken('free'),
        tier: 'free',
        status: 'active',
        usageCount: 0,
        createdAt: new Date().toISOString()
      });
    }

    const token = sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        githubProfile: user.githubProfile,
        avatar: user.avatar,
        plan: user.plan || 'free',
        isFounder: false,
        isAdmin: false,
        role: 'user',
        streakCount: user.streakCount || 1,
        githubConnected: !!user.githubConnected,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GitHub OAuth Connect / Sign In
app.post('/api/auth/github', async (req, res) => {
  try {
    const { githubUsername } = req.body;
    const username = (githubUsername || 'dev_user').trim().replace(/^@/, '');
    const email = `gh_${username.toLowerCase()}@users.noreply.github.com`;

    let user = getUserByEmail(email);
    if (!user) {
      const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const hashedPassword = await hash('github_oauth_pass', 10);
      user = {
        id: userId,
        name: username,
        email: email.toLowerCase(),
        phone: '',
        githubProfile: `https://github.com/${username}`,
        password: hashedPassword,
        avatar: 'avatar_ninja',
        githubConnected: true,
        githubUsername: username,
        plan: 'free',
        provider: 'github',
        isFounder: false,
        isAdmin: false,
        role: 'user',
        createdAt: new Date().toISOString()
      };
      createUser(user);

      createApiKey({
        id: 'key_' + Date.now(),
        userId,
        name: 'GitHub OAuth Starter Key',
        token: generateOmniToken('free'),
        tier: 'free',
        status: 'active',
        usageCount: 0,
        createdAt: new Date().toISOString()
      });
    } else {
      user = updateUser(user.id, { githubConnected: true, githubUsername: username, isFounder: false, isAdmin: false, role: 'user' });
    }

    const token = sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        githubProfile: user.githubProfile,
        avatar: user.avatar,
        plan: user.plan || 'free',
        isFounder: false,
        isAdmin: false,
        role: 'user',
        streakCount: user.streakCount || 1,
        githubConnected: true,
        githubUsername: username
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// REAL GITHUB OAUTH & GOOGLE OAUTH ROUTES
// -------------------------------------------------------------

// 1. Get Auth URLs & Config Status
app.get('/api/auth/oauth-config', (req, res) => {
  res.json({
    success: true,
    githubConfigured: !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    googleConfigured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    githubClientId: process.env.GITHUB_CLIENT_ID || null,
    googleClientId: process.env.GOOGLE_CLIENT_ID || null,
  });
});

// 2. Initiate GitHub OAuth Redirect URL
app.get('/api/auth/github/url', (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return res.json({ success: false, configured: false, error: 'GitHub OAuth Client ID is not configured in .env file.' });
  }
  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const redirectUri = encodeURIComponent(`${appUrl}/api/auth/github/callback`);
  const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=read:user%20user:email`;
  res.json({ success: true, configured: true, url });
});

// 3. GitHub OAuth Callback Handler
app.get('/api/auth/github/callback', async (req, res) => {
  const { code } = req.query;
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

  if (!code || !clientId || !clientSecret) {
    return res.redirect(`${appUrl}/?auth_error=${encodeURIComponent('Missing OAuth credentials or code.')}`);
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code
      })
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || 'Failed to exchange GitHub OAuth code');
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'User-Agent': 'Keyra-API-Hub'
      }
    });
    const ghUser = await userRes.json();

    let email = ghUser.email;
    if (!email) {
      const emailRes = await fetch('https://api.github.com/user/emails', {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'User-Agent': 'Keyra-API-Hub'
        }
      });
      const emails = await emailRes.json();
      if (Array.isArray(emails) && emails.length > 0) {
        const primary = emails.find(e => e.primary && e.verified) || emails[0];
        email = primary.email;
      }
    }

    if (!email) {
      email = `${ghUser.login.toLowerCase()}@users.noreply.github.com`;
    }

    let user = getUserByEmail(email);
    if (!user) {
      const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const hashedPassword = await hash(randomBytes(8).toString('hex'), 10);
      user = {
        id: userId,
        name: ghUser.name || ghUser.login,
        email: email.toLowerCase(),
        phone: '',
        githubProfile: ghUser.html_url || `https://github.com/${ghUser.login}`,
        password: hashedPassword,
        avatar: ghUser.avatar_url || 'avatar_ninja',
        githubConnected: true,
        githubUsername: ghUser.login,
        plan: 'free',
        provider: 'github',
        createdAt: new Date().toISOString()
      };
      createUser(user);

      createApiKey({
        id: 'key_' + Date.now(),
        userId,
        name: 'GitHub OAuth Starter Key',
        token: generateOmniToken('free'),
        tier: 'free',
        status: 'active',
        usageCount: 0,
        createdAt: new Date().toISOString()
      });
    } else {
      user = updateUser(user.id, {
        githubConnected: true,
        githubUsername: ghUser.login,
        githubProfile: ghUser.html_url || user.githubProfile
      });
    }

    const token = sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    return res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>GitHub Authentication</title></head>
        <body style="background:#000;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
          <div style="text-align:center;">
            <h2>⚡ Logged in with GitHub!</h2>
            <p>Redirecting to Keyra Dashboard...</p>
          </div>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_SUCCESS', token: '${token}' }, '*');
              window.close();
            } else {
              window.location.href = '${appUrl}/?token=${token}&auth_success=true';
            }
          </script>
        </body>
      </html>
    `);
  } catch (err) {
    return res.redirect(`${appUrl}/?auth_error=${encodeURIComponent(err.message)}`);
  }
});

// 4. Initiate Google OAuth Redirect URL
app.get('/api/auth/google/url', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.json({ success: false, configured: false, error: 'Google OAuth Client ID is not configured in .env file.' });
  }
  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const redirectUri = encodeURIComponent(`${appUrl}/api/auth/google/callback`);
  const scope = encodeURIComponent('openid profile email');
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
  res.json({ success: true, configured: true, url });
});

// 5. Google OAuth Callback Handler
app.get('/api/auth/google/callback', async (req, res) => {
  const { code } = req.query;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

  if (!code || !clientId || !clientSecret) {
    return res.redirect(`${appUrl}/?auth_error=${encodeURIComponent('Missing Google OAuth credentials or code.')}`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: 'authorization_code'
      })
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || 'Failed to exchange Google OAuth code');
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
    });
    const gUser = await userRes.json();

    if (!gUser.email) {
      throw new Error('Google did not return an email address');
    }

    let user = getUserByEmail(gUser.email);
    if (!user) {
      const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const hashedPassword = await hash(randomBytes(8).toString('hex'), 10);
      user = {
        id: userId,
        name: gUser.name || gUser.given_name || 'Google Developer',
        email: gUser.email.toLowerCase(),
        phone: '',
        githubProfile: `https://github.com/${gUser.email.split('@')[0]}`,
        password: hashedPassword,
        avatar: gUser.picture || 'avatar_wizard',
        plan: 'free',
        provider: 'google',
        createdAt: new Date().toISOString()
      };
      createUser(user);

      createApiKey({
        id: 'key_' + Date.now(),
        userId,
        name: 'Google OAuth Starter Key',
        token: generateOmniToken('free'),
        tier: 'free',
        status: 'active',
        usageCount: 0,
        createdAt: new Date().toISOString()
      });
    }

    const token = sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    return res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Google Authentication</title></head>
        <body style="background:#000;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
          <div style="text-align:center;">
            <h2>⚡ Logged in with Google!</h2>
            <p>Redirecting to Keyra Dashboard...</p>
          </div>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_SUCCESS', token: '${token}' }, '*');
              window.close();
            } else {
              window.location.href = '${appUrl}/?token=${token}&auth_success=true';
            }
          </script>
        </body>
      </html>
    `);
  } catch (err) {
    return res.redirect(`${appUrl}/?auth_error=${encodeURIComponent(err.message)}`);
  }
});

// Demo Founder Auth Token Generator (Disabled in production unless ALLOW_DEMO_AUTH=true)
app.post('/api/auth/demo-founder', (req, res) => {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_AUTH !== 'true') {
    return res.status(403).json({ success: false, error: 'Demo auth is disabled in production.' });
  }
  try {
    let founder = getUserById('usr_founder') || getUserByEmail('founder@omniapi.dev');
    if (!founder) {
      founder = {
        id: 'usr_founder',
        name: 'Omni Founder Admin',
        email: 'founder@omniapi.dev',
        isFounder: true,
        isAdmin: true,
        role: 'admin'
      };
    }
    const token = sign({ id: founder.id, email: founder.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      user: {
        id: founder.id,
        name: founder.name,
        email: founder.email,
        isFounder: true,
        isAdmin: true,
        role: 'admin',
        avatar: founder.avatar || 'avatar_wizard',
        streakCount: founder.streakCount || 5,
        githubConnected: true,
        githubUsername: founder.githubUsername || 'omnifounder'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Request Password Reset Code
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: 'Email address is required.' });

    const user = getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, error: 'No account found with this email address.' });
    }

    const resetCode = '123456'; // Demo code for instant recovery
    createPasswordReset(email, resetCode);

    res.json({
      success: true,
      message: `Password reset verification code sent! Use code: ${resetCode}`,
      demoCode: resetCode
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reset Password with Code
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ success: false, error: 'Email, verification code, and new password are required.' });
    }

    const isValid = verifyPasswordReset(email, code);
    if (!isValid) {
      return res.status(400).json({ success: false, error: 'Invalid or expired verification code.' });
    }

    const user = getUserByEmail(email);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    const hashedPassword = await hash(String(newPassword), 10);
    updateUser(user.id, { password: hashedPassword });

    res.json({ success: true, message: 'Password reset successfully! You can now log in.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Profile (Avatar & Name)
app.put('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const { name, avatar, githubUsername } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (avatar) updates.avatar = avatar;
    if (githubUsername !== undefined) {
      updates.githubUsername = githubUsername;
      updates.githubConnected = !!githubUsername;
      if (githubUsername) updates.githubProfile = `https://github.com/${githubUsername}`;
    }

    const updatedUser = updateUser(req.user.id, updates);
    res.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        githubConnected: !!updatedUser.githubConnected,
        githubUsername: updatedUser.githubUsername || null,
        githubProfile: updatedUser.githubProfile,
        isFounder: !!updatedUser.isFounder,
        streakCount: updatedUser.streakCount || 1,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Change Password
app.put('/api/user/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current password and new password are required.' });
    }

    const user = getUserById(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    const isMatch = await compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect.' });
    }

    const hashedPassword = await hash(newPassword, 10);
    updateUser(user.id, { password: hashedPassword });

    res.json({ success: true, message: 'Password updated successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// User Activity & Streak Heatmap Data
app.get('/api/user/activity', authenticateToken, (req, res) => {
  try {
    const user = getUserById(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    res.json({
      success: true,
      streakCount: user.streakCount || 1,
      streakBadges: user.streakBadges || [],
      activityMap: user.activityMap || {},
      lastActiveDate: user.lastActiveDate || new Date().toISOString().split('T')[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Demo Admin Auth Endpoint (Disabled in production unless ALLOW_DEMO_AUTH=true)
app.post('/api/auth/demo-admin', (req, res) => {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_AUTH !== 'true') {
    return res.status(403).json({ success: false, error: 'Demo admin login is disabled in production.' });
  }
  try {
    let user = getUserByEmail('admin@omniapi.dev') || getUserById('usr_admin_default') || getUserByEmail('founder@omniapi.dev');
    if (!user) {
      user = createUser({
        id: 'usr_admin_default',
        name: 'Omni System Admin',
        email: 'admin@omniapi.dev',
        isFounder: true,
        isAdmin: true,
        role: 'admin',
        avatar: 'avatar_cat',
        streakCount: 5,
        githubConnected: true,
        githubUsername: 'admin'
      });
    }
    const token = sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        githubProfile: user.githubProfile || '',
        avatar: user.avatar,
        plan: user.plan || 'pro',
        isFounder: true,
        isAdmin: true,
        role: 'admin',
        streakCount: user.streakCount || 5,
        githubConnected: true,
        githubUsername: user.githubUsername || 'admin'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// Founder Admin Panel Metrics
app.get('/api/admin/metrics', authenticateToken, (req, res) => {
  try {
    const user = getUserById(req.user.id);
    if (!user || (!user.isFounder && !user.isAdmin && user.role !== 'admin' && !user.email.includes('founder') && !user.email.includes('admin'))) {
      return res.status(403).json({ success: false, error: 'Access denied. Founder or Admin authorization required.' });
    }

    const metrics = getAdminMetrics();
    res.json({
      success: true,
      metrics
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Request Password Reset
app.post('/api/auth/forgot-password-request', (req, res) => {
  const { email } = req.body;
  const user = getUserByEmail(email);
  if (!user) {
    return res.status(404).json({ success: false, error: 'No user registered with this email address.' });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  createPasswordReset(email, code);

  // In production this sends an email. Here we return the demo code directly for convenience!
  res.json({
    success: true,
    message: `Password reset verification code generated!`,
    demoCode: code
  });
});

// Verify & Reset Password
app.post('/api/auth/forgot-password-reset', async (req, res) => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) {
    return res.status(400).json({ success: false, error: 'Email, code, and new password are required.' });
  }

  const isValid = verifyPasswordReset(email, code);
  if (!isValid) {
    return res.status(400).json({ success: false, error: 'Invalid or expired verification code.' });
  }

  const user = getUserByEmail(email);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found.' });
  }

  const hashedPassword = await hash(newPassword, 10);
  updateUser(user.id, { password: hashedPassword });

  res.json({ success: true, message: 'Password updated successfully! You can now log in.' });
});

// Get Logged In User Profile
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = getUserById(req.user.id);
  if (!user) return res.status(404).json({ success: false, error: 'User not found' });

  const { password, ...userProfile } = user;
  res.json({ success: true, user: userProfile });
});

// Update Profile & Avatar
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, githubProfile, avatar, currentPassword, newPassword } = req.body;
    const user = getUserById(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const updates = {};
    if (name) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (githubProfile) {
      const githubRegex = /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9_-]+\/?$/;
      if (!githubRegex.test(githubProfile.trim())) {
        return res.status(400).json({ success: false, error: 'Invalid GitHub Profile URL.' });
      }
      updates.githubProfile = githubProfile.trim();
    }
    if (avatar) updates.avatar = avatar;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, error: 'Current password is required to set a new password.' });
      }
      const match = await compare(currentPassword, user.password);
      if (!match) {
        return res.status(400).json({ success: false, error: 'Incorrect current password.' });
      }
      updates.password = await hash(newPassword, 10);
    }

    const updatedUser = updateUser(user.id, updates);
    const { password, ...userProfile } = updatedUser;

    res.json({ success: true, user: userProfile, message: 'Profile updated successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 2. API KEYS MANAGEMENT ENDPOINTS
// ==========================================

// Get user API keys
app.get('/api/user/keys', authenticateToken, (req, res) => {
  const keys = getApiKeysByUserId(req.user.id);
  res.json({ success: true, keys });
});

// Generate new API key
app.post('/api/user/keys/generate', authenticateToken, (req, res) => {
  const { keyName, tier: requestedTier } = req.body;
  const user = getUserById(req.user.id);
  const userTier = user.tier || user.plan || 'starter';

  const existingActiveKeys = getApiKeysByUserId(req.user.id).filter(k => k.status === 'active');
  const maxKeysAllowed = (userTier === 'master' || userTier === 'paid') ? Infinity : (userTier === 'pro' ? 5 : 1);

  if (existingActiveKeys.length >= maxKeysAllowed) {
    const tierName = userTier === 'pro' ? 'Pro' : (userTier === 'master' || userTier === 'paid' ? 'Master' : 'Starter');
    return res.status(403).json({
      success: false,
      error: `Active key limit reached for ${tierName} Key tier (${existingActiveKeys.length}/${maxKeysAllowed === Infinity ? 'Unlimited' : maxKeysAllowed}). Upgrade your plan to generate more active keys.`,
      code: 'ERR_KEY_LIMIT_REACHED'
    });
  }

  const effectiveTier = requestedTier && (userTier === 'master' || requestedTier === userTier) ? requestedTier : userTier;

  const newKey = {
    id: 'key_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    userId: user.id,
    name: keyName || `${effectiveTier.toUpperCase()} API Key ${existingActiveKeys.length + 1}`,
    token: generateOmniToken(effectiveTier),
    tier: effectiveTier,
    status: 'active',
    usageCount: 0,
    createdAt: new Date().toISOString()
  };

  createApiKey(newKey);
  res.json({ success: true, key: newKey, message: 'New API Key generated successfully!' });
});

// Revoke API key
app.post('/api/user/keys/revoke', authenticateToken, (req, res) => {
  const { keyId } = req.body;
  const revoked = revokeApiKey(keyId, req.user.id);
  if (!revoked) {
    return res.status(404).json({ success: false, error: 'API Key not found or already revoked.' });
  }
  res.json({ success: true, message: 'API Key has been revoked.' });
});

// Upgrade User Access Level Tier (Starter, Pro, Master)
app.post('/api/user/upgrade', authenticateToken, (req, res) => {
  const { tier } = req.body;
  const targetTier = (tier === 'master' || tier === 'paid') ? 'master' : (tier === 'pro' ? 'pro' : 'starter');
  const callLimit = targetTier === 'master' ? 50000 : (targetTier === 'pro' ? 15000 : 1000);
  const keyLimitStr = targetTier === 'master' ? 'unlimited' : (targetTier === 'pro' ? '5 active' : '1 active');

  const updated = updateUser(req.user.id, { plan: targetTier, tier: targetTier });
  // Upgrade existing active user keys to target tier
  const keys = getApiKeysByUserId(req.user.id);
  keys.forEach(k => {
    if (k.status === 'active') {
      k.tier = targetTier;
    }
  });

  res.json({
    success: true,
    message: `Successfully upgraded to ${targetTier.toUpperCase()} Tier (${callLimit.toLocaleString()} calls/mo per key, ${keyLimitStr} keys)!`,
    user: updated
  });
});

// Get Public System & API Gateway Operational Status
app.get('/api/system/status', (req, res) => {
  res.json({
    status: 'operational',
    uptime: '99.98%',
    lastIncident: 'None reported (All systems healthy)',
    updatedAt: new Date().toISOString(),
    services: [
      { name: 'Weather API Proxy Gateway', status: 'operational', latency: '24ms', region: 'ap-south-1 (Mumbai)' },
      { name: 'Crypto & Finance Market Proxy', status: 'operational', latency: '31ms', region: 'ap-south-1 (Mumbai)' },
      { name: 'AI Summarizer & Sentiment Engine', status: 'operational', latency: '48ms', region: 'us-east-1 (N. Virginia)' },
      { name: 'IP Geolocation & City Metadata', status: 'operational', latency: '19ms', region: 'eu-central-1 (Frankfurt)' },
      { name: 'OmniAPI Gateway Auth & Rate Limiter', status: 'operational', latency: '6ms', region: 'Global Edge' }
    ]
  });
});

// ==========================================
// 3. LIVE PROXY GATEWAY ENDPOINTS
// ==========================================

// 1. Weather API Proxy
app.get('/api/v1/proxy/weather', gatewayKeyAuth, (req, res) => {
  const city = req.query.city || 'San Francisco';
  const weatherData = {
    status: 200,
    message: 'API Key successfully authenticated & active',
    authenticatedKey: req.apiKeyRecord ? req.apiKeyRecord.token : (req.query.apiKey || req.headers['x-omni-api-key']),
    keyTier: req.apiKeyRecord ? req.apiKeyRecord.tier : 'paid',
    usageCount: req.apiKeyRecord ? req.apiKeyRecord.usageCount : 1,
    provider: 'OmniWeather Engine v2',
    location: { city, country: 'US', lat: 37.7749, lon: -122.4194, timezone: 'PST' },
    current: {
      temp_c: 21.5,
      temp_f: 70.7,
      condition: 'Partly Cloudy',
      humidity: 58,
      wind_kph: 14.2,
      uv_index: 5,
      air_quality_index: 42
    },
    forecast_3day: [
      { day: 'Tomorrow', high_c: 23, low_c: 14, condition: 'Sunny' },
      { day: 'Day 2', high_c: 22, low_c: 13, condition: 'Clear Sky' },
      { day: 'Day 3', high_c: 19, low_c: 12, condition: 'Light Rain' }
    ],
    timestamp: new Date().toISOString()
  };
  res.json(weatherData);
});

// 2. Finance Crypto API Proxy
app.get('/api/v1/proxy/finance/crypto', gatewayKeyAuth, (req, res) => {
  res.json({
    status: 200,
    provider: 'OmniFinance Crypto Feed',
    base_currency: 'USD',
    market_snapshot: [
      { symbol: 'BTC', name: 'Bitcoin', price_usd: 68420.50, change_24h_percent: +3.45, market_cap_usd: '1.34T' },
      { symbol: 'ETH', name: 'Ethereum', price_usd: 3510.80, change_24h_percent: +2.18, market_cap_usd: '422B' },
      { symbol: 'SOL', name: 'Solana', price_usd: 148.90, change_24h_percent: +5.60, market_cap_usd: '68B' },
      { symbol: 'BNB', name: 'Binance Coin', price_usd: 575.20, change_24h_percent: -0.85, market_cap_usd: '84B' }
    ],
    last_updated: new Date().toISOString()
  });
});

// 3. Finance Currency API Proxy
app.get('/api/v1/proxy/finance/currency', gatewayKeyAuth, (req, res) => {
  const base = (req.query.base || 'USD').toUpperCase();
  res.json({
    status: 200,
    provider: 'OmniExchange API',
    base_currency: base,
    rates: {
      EUR: 0.92,
      GBP: 0.78,
      INR: 83.45,
      JPY: 157.30,
      CAD: 1.36,
      AUD: 1.51,
      CHF: 0.89
    },
    updated_at: new Date().toISOString()
  });
});

// 4. AI Summarizer Proxy
app.post('/api/v1/proxy/ai/summarize', gatewayKeyAuth, (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ success: false, error: 'Missing text parameter in JSON body.' });
  }

  const words = text.trim().split(/\s+/);
  const keyPoints = [
    'Summary generated by OmniAI Neural Model.',
    'Extracted key narrative and structural intent.',
    `Analyzed input containing ${words.length} words.`
  ];

  res.json({
    status: 200,
    provider: 'OmniAI NLP v4',
    summary: text.length > 120 ? text.substring(0, 120) + '... [Concise Executive Summary]' : text,
    key_phrases: words.slice(0, 5).map(w => w.replace(/[^a-zA-Z]/g, '')),
    sentiment: 'Positive',
    reading_time_seconds: Math.ceil(words.length / 3.5),
    processed_at: new Date().toISOString()
  });
});

// 5. Geolocation API Proxy
app.get('/api/v1/proxy/travel/geolocation', gatewayKeyAuth, (req, res) => {
  const targetIp = req.query.ip || '8.8.8.8';
  res.json({
    status: 200,
    provider: 'OmniGeo IP Engine',
    ip: targetIp,
    country: 'United States',
    country_code: 'US',
    region: 'California',
    city: 'Mountain View',
    zip: '94043',
    lat: 37.4223,
    lon: -122.085,
    isp: 'Google LLC',
    timezone: 'America/Los_Angeles'
  });
});

// 6. E-Commerce Products API Proxy
app.get('/api/v1/proxy/ecommerce/products', gatewayKeyAuth, (req, res) => {
  res.json({
    status: 200,
    provider: 'OmniStore Product API',
    total: 4,
    products: [
      { id: 101, title: 'Developer Wireless Mechanical Keyboard', price: 129.99, category: 'Electronics', rating: 4.9, stock: 45 },
      { id: 102, title: 'Ergonomic Cyberpunk Desk Mat', price: 34.50, category: 'Accessories', rating: 4.8, stock: 120 },
      { id: 103, title: 'Noise-Canceling Studio Headphones', price: 249.00, category: 'Audio', rating: 4.7, stock: 18 },
      { id: 104, title: 'Smart Ambient RGB Desk Light Strip', price: 49.99, category: 'Lighting', rating: 4.6, stock: 89 }
    ]
  });
});

// 7. QR Code Generator API Proxy
app.get('/api/v1/proxy/utilities/qrcode', gatewayKeyAuth, (req, res) => {
  const text = req.query.text || 'https://omniapi.dev';
  // Generates clean SVG QR code simulation output
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#0d1117"/>
    <rect x="20" y="20" width="50" height="50" fill="#6366f1"/>
    <rect x="30" y="30" width="30" height="30" fill="#0d1117"/>
    <rect x="130" y="20" width="50" height="50" fill="#6366f1"/>
    <rect x="140" y="30" width="30" height="30" fill="#0d1117"/>
    <rect x="20" y="130" width="50" height="50" fill="#6366f1"/>
    <rect x="30" y="140" width="30" height="30" fill="#0d1117"/>
    <rect x="80" y="80" width="40" height="40" fill="#a855f7"/>
    <text x="100" y="180" font-family="sans-serif" font-size="10" fill="#94a3b8" text-anchor="middle">OmniAPI QR</text>
  </svg>`;

  if (req.query.format === 'raw') {
    res.setHeader('Content-Type', 'image/svg+xml');
    return res.send(svg);
  }

  res.json({
    status: 200,
    provider: 'OmniQR Engine',
    input_text: text,
    format: 'svg',
    data_url: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
  });
});

// 8. Entertainment Trending Movies API Proxy
app.get('/api/v1/proxy/entertainment/movies', gatewayKeyAuth, (req, res) => {
  res.json({
    status: 200,
    provider: 'OmniCine Media Feed',
    trending: [
      { title: 'Neural Matrix 2099', rating: 9.1, genre: 'Sci-Fi / Cyberpunk', release_year: 2026 },
      { title: 'The Algorithm', rating: 8.8, genre: 'Thriller / Tech', release_year: 2025 },
      { title: 'Silicon Horizon', rating: 8.5, genre: 'Documentary', release_year: 2026 }
    ]
  });
});

// Fallback to SPA index.html
app.get('*', (req, res) => {
  const fs = require('fs');
  const distIndex = join(__dirname, 'dist', 'index.html');
  const publicIndex = join(__dirname, 'public', 'index.html');
  if (fs.existsSync(distIndex)) {
    res.sendFile(distIndex);
  } else {
    res.sendFile(publicIndex);
  }
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 OmniAPI Gateway Server running on http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
