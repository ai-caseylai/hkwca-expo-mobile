import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { functionsFetch, restFetch } from '../lib/api';
import { setAccessToken } from '../lib/authToken';

type AppUser = {
  id: string;
  email: string;
  owner_id?: string; // e.g. F001
  name?: string;
  owner_uuid?: string; // owners.id (uuid)
};

export type Pond = {
  id: string;
  pond_id: string;
  name: string;
  latitude?: number | null;
  longitude?: number | null;
};

type StoredSession = {
  access_token: string;
  refresh_token?: string;
  user: AppUser;
};

const STORAGE_KEY = 'hkwca_app_session_v1';

type AuthContextType = {
  user: AppUser | null;
  isLoading: boolean;
  isApproved: boolean;
  userPonds: Pond[];
  signIn: (ownerId: string, phone: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshUserPonds: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchOwnerDetails(ownerId: string): Promise<{ name?: string; uuid?: string }> {
  const q = `/owners?select=id,name&owner_id=eq.${encodeURIComponent(ownerId)}&is_deleted=eq.false&limit=1`;
  const data = await restFetch<Array<{ id: string; name?: string }>>(q);
  if (data && data.length > 0) return { uuid: data[0].id, name: data[0].name };
  return {};
}

async function fetchUserPonds(ownerUuid: string): Promise<Pond[]> {
  const q = `/ponds?select=id,pond_id,name,latitude,longitude&owner_id=eq.${encodeURIComponent(ownerUuid)}&is_deleted=eq.false&order=pond_id.asc`;
  return (await restFetch<Pond[]>(q)) || [];
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(false); // 改為 false，啟動時不阻塞 UI
  const [isApproved, setIsApproved] = useState(false);
  const [userPonds, setUserPonds] = useState<Pond[]>([]);

  const refreshUserPonds = async () => {
    if (!user?.owner_uuid) return;
    const ponds = await fetchUserPonds(user.owner_uuid);
    setUserPonds(ponds);
  };

  useEffect(() => {
    const init = async () => {
      // 靜默檢查是否有已保存的 session，不阻塞 UI
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setAccessToken(null);
          setUser(null);
          setIsApproved(false);
          return;
        }

        let parsed: StoredSession | null = null;
        try {
          parsed = JSON.parse(raw) as StoredSession;
        } catch {
          parsed = null;
        }

        if (!parsed?.access_token || !parsed?.user?.id) {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setAccessToken(null);
          setUser(null);
          setIsApproved(false);
          return;
        }

        setAccessToken(parsed.access_token);

        let nextUser = parsed.user;
        if (parsed.user.owner_id && (!parsed.user.name || !parsed.user.owner_uuid)) {
          const owner = await fetchOwnerDetails(parsed.user.owner_id);
          nextUser = {
            ...parsed.user,
            name: parsed.user.name || owner.name,
            owner_uuid: parsed.user.owner_uuid || owner.uuid,
          };
          await AsyncStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              ...parsed,
              user: nextUser,
            })
          );
        }

        setUser(nextUser);
        setIsApproved(true);

        if (nextUser.owner_uuid) {
          const ponds = await fetchUserPonds(nextUser.owner_uuid);
          setUserPonds(ponds);
        }
      } catch (error) {
        // 靜默失敗，不影響 UI
        console.log('Session restore failed:', error);
        setAccessToken(null);
        setUser(null);
        setIsApproved(false);
      }
    };

    init();
  }, []);

  const signIn = async (ownerId: string, phone: string) => {
    setIsLoading(true);
    try {
      const data = await functionsFetch<any>('/app-login', {
        method: 'POST',
        body: { owner_id: ownerId.trim().toUpperCase(), phone: phone.trim() },
      });

      if (!data?.success) {
        return { error: new Error(data?.error || '登入失敗') };
      }
      if (!data?.access_token || !data?.user?.id) {
        return { error: new Error('登入回傳資料不完整') };
      }

      setAccessToken(data.access_token);

      let ownerName = data.user?.name;
      let ownerUuid = data.user?.owner_uuid;
      if (!ownerName || !ownerUuid) {
        const owner = await fetchOwnerDetails(data.user.owner_id);
        ownerName = ownerName || owner.name;
        ownerUuid = ownerUuid || owner.uuid;
      }

      const nextUser: AppUser = {
        id: data.user.id,
        email: data.user.email,
        owner_id: data.user.owner_id,
        name: ownerName,
        owner_uuid: ownerUuid,
      };

      const session: StoredSession = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user: nextUser,
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));

      setUser(nextUser);
      setIsApproved(true);

      if (nextUser.owner_uuid) {
        const ponds = await fetchUserPonds(nextUser.owner_uuid);
        setUserPonds(ponds);
      }

      return { error: null };
    } catch (err) {
      return { error: err as Error };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setAccessToken(null);
    setUser(null);
    setIsApproved(false);
    setUserPonds([]);
  };

  const value = useMemo(
    () => ({ user, isLoading, isApproved, userPonds, signIn, signOut, refreshUserPonds }),
    [user, isLoading, isApproved, userPonds]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
