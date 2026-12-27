import {
  Conversation,
  NotificationItem,
  UserApplication,
  UserMemory,
  UserProfile,
  VaultDocument,
} from '../../types';

const ACTIVE_USER_KEY = 'saathi_active_user_v2';
const USERS_MAP_KEY = 'saathi_users_map_v2';

function userKey(userId: string, scope: string): string {
  return `saathi_u_${userId}_${scope}_v2`;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export const storageService = {
  getUser(): UserProfile | null {
    // Login lasts only for this browser tab; accounts stay saved in localStorage.
    try {
      return JSON.parse(sessionStorage.getItem(ACTIVE_USER_KEY) || 'null');
    } catch {
      return null;
    }
  },
  saveUser(user: UserProfile): void {
    try {
      sessionStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
    const map = safeRead<Record<string, UserProfile>>(USERS_MAP_KEY, {});
    map[user.id] = user;
    safeWrite(USERS_MAP_KEY, map);
  },
  findUserByMobile(mobile: string): UserProfile | null {
    const map = safeRead<Record<string, UserProfile>>(USERS_MAP_KEY, {});
    const found = Object.values(map).find((u) => u.mobile === mobile);
    return found || null;
  },
  clearUser(): void {
    try {
      sessionStorage.removeItem(ACTIVE_USER_KEY);
    } catch {
      // ignore
    }
  },

  getConversations(userId: string): Conversation[] {
    return safeRead<Conversation[]>(userKey(userId, 'conversations'), []);
  },
  saveConversations(userId: string, convs: Conversation[]): void {
    safeWrite(userKey(userId, 'conversations'), convs);
  },

  getMemory(userId: string): UserMemory {
    return safeRead<UserMemory>(userKey(userId, 'memory'), {
      rememberedFacts: [],
      recentTopics: [],
      updatedAt: new Date().toISOString(),
    });
  },
  saveMemory(userId: string, memory: UserMemory): void {
    safeWrite(userKey(userId, 'memory'), memory);
  },

  getApplications(userId: string): UserApplication[] {
    return safeRead<UserApplication[]>(userKey(userId, 'applications'), []);
  },
  saveApplications(userId: string, apps: UserApplication[]): void {
    safeWrite(userKey(userId, 'applications'), apps);
  },

  getSavedSchemeIds(userId: string): string[] {
    return safeRead<string[]>(userKey(userId, 'saved_schemes'), []);
  },
  saveSavedSchemeIds(userId: string, ids: string[]): void {
    safeWrite(userKey(userId, 'saved_schemes'), ids);
  },

  getVaultDocuments(userId: string): VaultDocument[] {
    return safeRead<VaultDocument[]>(userKey(userId, 'vault_docs'), []);
  },
  saveVaultDocuments(userId: string, docs: VaultDocument[]): void {
    safeWrite(userKey(userId, 'vault_docs'), docs);
  },

  getNotifications(userId: string): NotificationItem[] {
    return safeRead<NotificationItem[]>(userKey(userId, 'notifications'), []);
  },
  saveNotifications(userId: string, items: NotificationItem[]): void {
    safeWrite(userKey(userId, 'notifications'), items);
  },

  getDocStatusMap(
    userId: string
  ): Record<
    string,
    { status: 'available' | 'missing' | 'uploaded'; file?: { name: string; sizeKB: number; uploadedAt: string } }
  > {
    return safeRead(userKey(userId, 'doc_status'), {});
  },
  saveDocStatusMap(
    userId: string,
    map: Record<
      string,
      { status: 'available' | 'missing' | 'uploaded'; file?: { name: string; sizeKB: number; uploadedAt: string } }
    >
  ): void {
    safeWrite(userKey(userId, 'doc_status'), map);
  },

  resetAll(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('saathi_')) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
  },
};
