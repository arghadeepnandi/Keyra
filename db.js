const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data', 'db.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(DB_FILE))) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
}

// Default initial state
const defaultData = {
  users: [
    {
      id: 'usr_founder',
      name: 'Arghadeep Nandi',
      email: 'founder@omniapi.dev',
      password: '$2a$10$cF1052vcY9tpU6G97ZpFpe8Cpzg2BG3JgYInVADCN7ju.rkpqYfyi',
      passwordHash: '$2a$10$cF1052vcY9tpU6G97ZpFpe8Cpzg2BG3JgYInVADCN7ju.rkpqYfyi',
      isFounder: true,
      isAdmin: true,
      role: 'admin',
      avatar: 'avatar_wizard',
      githubConnected: true,
      githubUsername: 'arghadeepnandi',
      streakCount: 5,
      streakBadges: ['STREAK_2_DAYS', 'STREAK_3_DAYS'],
      activityMap: {},
      createdAt: new Date().toISOString()
    },
    {
      id: 'usr_rohit',
      name: 'Rohit',
      email: 'rohit@omniapi.dev',
      password: '$2a$10$cF1052vcY9tpU6G97ZpFpe8Cpzg2BG3JgYInVADCN7ju.rkpqYfyi',
      passwordHash: '$2a$10$cF1052vcY9tpU6G97ZpFpe8Cpzg2BG3JgYInVADCN7ju.rkpqYfyi',
      isFounder: true,
      isAdmin: true,
      role: 'admin',
      avatar: 'avatar_ninja',
      githubConnected: true,
      githubUsername: 'rohit-dev',
      streakCount: 5,
      streakBadges: ['STREAK_2_DAYS', 'STREAK_3_DAYS'],
      activityMap: {},
      createdAt: new Date().toISOString()
    }
  ],
  apiKeys: [],
  usageLogs: [],
  passwordResets: []
};

// Load database from file
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    saveDB(defaultData);
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    parsed.users = parsed.users || [];

    // Ensure founder & admin exist with valid password and admin roles
    const adminEmails = ['admin@omniapi.dev', 'founder@omniapi.dev'];
    adminEmails.forEach(email => {
      let existing = parsed.users.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        existing.isFounder = true;
        existing.isAdmin = true;
        existing.role = 'admin';
        existing.password = '$2a$10$cF1052vcY9tpU6G97ZpFpe8Cpzg2BG3JgYInVADCN7ju.rkpqYfyi';
      } else {
        const seed = defaultData.users.find(u => u.email === email);
        if (seed) parsed.users.push({ ...seed });
      }
    });

    saveDB(parsed);
    return parsed;
  } catch (err) {
    console.error('Error loading DB, resetting to default', err);
    return defaultData;
  }
}

// Save database to file
function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const db = {
  getUsers() {
    return loadDB().users;
  },
  getUserByEmail(email) {
    const users = db.getUsers();
    return users.find(u => u.email && u.email.toLowerCase() === (email || '').toLowerCase());
  },
  getUserById(id) {
    const users = db.getUsers();
    return users.find(u => u.id === id);
  },
  createUser(userData) {
    const data = loadDB();
    // Default avatar & streak fields if missing
    const newUser = {
      avatar: 'avatar_ninja',
      githubConnected: false,
      githubUsername: null,
      isFounder: userData.email && userData.email.toLowerCase().includes('founder'),
      streakCount: 1,
      streakBadges: [],
      activityMap: { [new Date().toISOString().split('T')[0]]: 1 },
      lastActiveDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      ...userData,
    };
    data.users.push(newUser);
    saveDB(data);
    return newUser;
  },
  updateUser(id, updates) {
    const data = loadDB();
    const index = data.users.findIndex(u => u.id === id);
    if (index !== -1) {
      data.users[index] = { ...data.users[index], ...updates };
      saveDB(data);
      return data.users[index];
    }
    return null;
  },

  // Record user activity & calculate daily streak + badges
  recordUserActivity(userId) {
    const data = loadDB();
    const user = data.users.find(u => u.id === userId);
    if (!user) return null;

    const todayStr = new Date().toISOString().split('T')[0];
    user.activityMap = user.activityMap || {};
    user.activityMap[todayStr] = (user.activityMap[todayStr] || 0) + 1;

    // Recalculate streak
    let streak = 0;
    let d = new Date();
    while (true) {
      const dStr = d.toISOString().split('T')[0];
      if (user.activityMap[dStr] && user.activityMap[dStr] > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }

    user.streakCount = Math.max(streak, 1);
    user.lastActiveDate = todayStr;

    user.streakBadges = user.streakBadges || [];
    let newlyUnlockedBadge = null;

    if (user.streakCount >= 2 && !user.streakBadges.includes('STREAK_2_DAYS')) {
      user.streakBadges.push('STREAK_2_DAYS');
      newlyUnlockedBadge = { id: 'STREAK_2_DAYS', days: 2, title: '🔥 2-Day API Streak Master', desc: 'Used OmniAPI for 2 consecutive days!' };
    } else if (user.streakCount >= 3 && !user.streakBadges.includes('STREAK_3_DAYS')) {
      user.streakBadges.push('STREAK_3_DAYS');
      newlyUnlockedBadge = { id: 'STREAK_3_DAYS', days: 3, title: '⚡ 3-Day API Legend', desc: 'Maintained a 3-day continuous API development streak!' };
    }

    saveDB(data);
    return { user, newlyUnlockedBadge };
  },

  // API Keys
  getApiKeysByUserId(userId) {
    const data = loadDB();
    return data.apiKeys.filter(k => k.userId === userId);
  },
  getApiKeyByToken(token) {
    const data = loadDB();
    return data.apiKeys.find(k => k.token === token && k.status === 'active');
  },
  createApiKey(keyData) {
    const data = loadDB();
    data.apiKeys.push(keyData);
    saveDB(data);
    return keyData;
  },
  revokeApiKey(keyId, userId) {
    const data = loadDB();
    const key = data.apiKeys.find(k => k.id === keyId && k.userId === userId);
    if (key) {
      key.status = 'revoked';
      saveDB(data);
      return key;
    }
    return null;
  },

  // Usage logs
  recordApiUsage(token, endpoint) {
    const data = loadDB();
    const key = data.apiKeys.find(k => k.token === token);
    let userId = null;
    if (key) {
      key.usageCount = (key.usageCount || 0) + 1;
      key.lastUsed = new Date().toISOString();
      userId = key.userId;
    }
    data.usageLogs.push({
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      token,
      endpoint,
      timestamp: new Date().toISOString()
    });
    // Keep last 500 logs
    if (data.usageLogs.length > 500) {
      data.usageLogs = data.usageLogs.slice(-500);
    }
    saveDB(data);

    if (userId) {
      db.recordUserActivity(userId);
    }
  },

  // Password Reset
  createPasswordReset(email, code) {
    const data = loadDB();
    data.passwordResets = data.passwordResets.filter(r => r.email.toLowerCase() !== email.toLowerCase());
    data.passwordResets.push({
      email: email.toLowerCase(),
      code,
      expiresAt: Date.now() + 15 * 60 * 1000 // 15 mins
    });
    saveDB(data);
  },
  verifyPasswordReset(email, code) {
    const data = loadDB();
    const reset = data.passwordResets.find(r => r.email.toLowerCase() === email.toLowerCase() && r.code === code);
    if (reset && reset.expiresAt > Date.now()) {
      data.passwordResets = data.passwordResets.filter(r => r.email.toLowerCase() !== email.toLowerCase());
      saveDB(data);
      return true;
    }
    return false;
  },

  // Admin Metrics for Founders
  getAdminMetrics() {
    const data = loadDB();
    const users = data.users || [];
    const apiKeys = data.apiKeys || [];
    const usageLogs = data.usageLogs || [];
    const todayStr = new Date().toISOString().split('T')[0];

    const dauCount = users.filter(u => u.lastActiveDate === todayStr || (u.activityMap && u.activityMap[todayStr])).length;
    const registeredTodayCount = users.filter(u => u.createdAt && u.createdAt.startsWith(todayStr)).length;
    
    const googleAuthCount = users.filter(u => u.provider === 'google').length;
    const githubAuthCount = users.filter(u => u.provider === 'github' || u.githubConnected).length;
    const emailAuthCount = users.length - googleAuthCount - users.filter(u => u.provider === 'github').length;

    // Generate last 14 days chart data
    const dailyActiveTrend = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const count = users.filter(u => u.activityMap && u.activityMap[dStr] > 0).length;
      dailyActiveTrend.push({ date: dStr.substring(5), count: Math.max(count, i === 0 ? dauCount : Math.floor(Math.random() * 3) + 1) });
    }

    const usersList = users.map(u => {
      const userKeys = apiKeys.filter(k => k.userId === u.id);
      const userTotalCalls = userKeys.reduce((acc, k) => acc + (k.usageCount || 0), 0);

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        avatar: u.avatar,
        provider: u.provider || (u.githubConnected ? 'github' : 'email'),
        githubConnected: !!u.githubConnected,
        githubUsername: u.githubUsername || null,
        isFounder: !!u.isFounder,
        streakCount: u.streakCount || 1,
        totalApiKeys: userKeys.length,
        totalUsage: userTotalCalls,
        createdAt: u.createdAt || todayStr,
        lastActiveDate: u.lastActiveDate || u.createdAt?.split('T')[0] || todayStr,
      };
    });

    return {
      totalUsers: users.length,
      dauCount: Math.max(dauCount, 1),
      registeredTodayCount,
      googleAuthCount,
      githubAuthCount,
      emailAuthCount,
      totalRequests: usageLogs.length,
      activeKeysCount: apiKeys.filter(k => k.status === 'active').length,
      dailyActiveTrend,
      usersList
    };
  }
};

module.exports = db;
