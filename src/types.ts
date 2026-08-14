export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  githubProfile?: string;
  avatar?: string;
  plan?: string;
  tier?: 'starter' | 'pro' | 'master' | 'free' | 'paid';
  isFounder?: boolean;
  isAdmin?: boolean;
  role?: string;
  streakCount?: number;
  streakBadges?: string[];
  githubConnected?: boolean;
  githubUsername?: string | null;
  activityMap?: { [date: string]: number };
  lastActiveDate?: string;
  apiUsageBreakdown?: {
    apiId: string;
    apiName: string;
    category: string;
    count: number;
    lastUsed: string;
  }[];
}

export interface ApiKey {
  id: string;
  userId: string;
  name: string;
  token: string;
  tier: 'starter' | 'pro' | 'master' | 'free' | 'paid';
  status: 'active' | 'revoked';
  usageCount: number;
  createdAt: string;
  lastUsed?: string;
}

export interface UserApiUsage {
  apiId: string;
  apiName: string;
  category: string;
  count: number;
  lastUsed: string;
}

export interface ApiEndpoint {
  id: string;
  name: string;
  category: string;
  icon: string;
  image?: string;
  endpoint: string;
  method: string;
  tier: 'free' | 'premium' | 'paid' | 'starter' | 'pro' | 'master';
  accuracy: string;
  latency: string;
  description: string;
  params?: {
    name: string;
    type: string;
    default?: string;
    placeholder?: string;
  }[];
}

export interface SystemServiceStatus {
  name: string;
  status: 'operational' | 'degraded' | 'maintenance';
  latency: string;
  region?: string;
}

export interface SystemStatusData {
  status: string;
  uptime: string;
  lastIncident: string;
  updatedAt: string;
  services: SystemServiceStatus[];
}
