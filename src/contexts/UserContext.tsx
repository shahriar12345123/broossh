// Global user state for the Telegram Mini App

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getTelegramUser, getStartParam, initTelegramApp, getMockUser } from "@/lib/telegram";
import { getOrCreateUser, getUser } from "@/lib/api";

interface UserData {
  id: string;
  telegram_id: string;
  username: string;
  display_name: string | null;
  tokens: number;
  referred_by: string | null;
  joined_channel: boolean;
  created_at: string;
}

interface UserContextType {
  user: UserData | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType>({
  user: null,
  loading: true,
  refreshUser: async () => {},
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const initUser = useCallback(async () => {
    try {
      initTelegramApp();
      const tgUser = getTelegramUser() || getMockUser();
      const referredBy = getStartParam();

      const dbUser = await getOrCreateUser(
        String(tgUser.id),
        tgUser.username || `user_${tgUser.id}`,
        `${tgUser.first_name}${tgUser.last_name ? " " + tgUser.last_name : ""}`,
        referredBy
      );

      setUser(dbUser as UserData);
    } catch (err) {
      console.error("Failed to init user:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!user) return;
    const fresh = await getUser(user.telegram_id);
    if (fresh) setUser(fresh as UserData);
  }, [user]);

  useEffect(() => {
    initUser();
  }, [initUser]);

  return (
    <UserContext.Provider value={{ user, loading, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
