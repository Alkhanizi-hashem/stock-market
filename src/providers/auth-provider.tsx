import { createContext, type PropsWithChildren, use, useEffect, useState } from 'react';

import {
  initializeDatabase,
  logIn as logInDatabase,
  logOut as logOutDatabase,
  restoreSession,
  signUp as signUpDatabase,
  type User,
} from '@/services/database';

type AuthContextValue = {
  user: User | null;
  isReady: boolean;
  logIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    initializeDatabase()
      .then(restoreSession)
      .then((session) => mounted && setUser(session))
      .finally(() => mounted && setIsReady(true));
    return () => {
      mounted = false;
    };
  }, []);

  const value: AuthContextValue = {
    user,
    isReady,
    logIn: async (email, password) => setUser(await logInDatabase(email, password)),
    signUp: async (name, email, password) => setUser(await signUpDatabase(name, email, password)),
    logOut: async () => {
      await logOutDatabase();
      setUser(null);
    },
    refreshUser: async () => {
      if (user) setUser(await restoreSession());
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
