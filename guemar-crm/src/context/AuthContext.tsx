import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { AppUser, UserRole } from '../types';

// --- Comptes démo (fonctionnent toujours, même sans Firebase Auth configuré) ---
const DEMO_ACCOUNTS: Record<string, { password: string; user: AppUser }> = {
  'admin@guemar.ml': {
    password: 'guemar2026',
    user: { uid: 'demo-admin', email: 'admin@guemar.ml', displayName: 'Administrateur GUEMAR', role: 'admin' },
  },
  'manager@guemar.ml': {
    password: 'guemar2026',
    user: { uid: 'demo-manager', email: 'manager@guemar.ml', displayName: 'Manager GUEMAR', role: 'manager' },
  },
};

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
  isManager: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Restaurer session démo depuis localStorage
  useEffect(() => {
    const savedDemo = localStorage.getItem('guemar_demo_user');
    if (savedDemo) {
      try {
        setUser(JSON.parse(savedDemo));
        setIsDemoMode(true);
        setLoading(false);
        return;
      } catch {}
    }

    // Écouter Firebase Auth
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);

        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userDoc = await getDoc(userDocRef);

          let appUser: AppUser;

          if (userDoc.exists()) {
            const data = userDoc.data();
            appUser = {
              uid: fbUser.uid,
              email: fbUser.email || '',
              displayName: data.displayName || fbUser.displayName || fbUser.email || '',
              role: (data.role as UserRole) || 'admin',
              avatar: data.avatar,
            };
          } else {
            appUser = {
              uid: fbUser.uid,
              email: fbUser.email || '',
              displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Utilisateur',
              role: 'admin',
            };
            await setDoc(userDocRef, {
              email: appUser.email,
              displayName: appUser.displayName,
              role: appUser.role,
              createdAt: new Date().toISOString(),
            });
          }

          setUser(appUser);
        } catch (err) {
          console.error('Erreur profil Firestore:', err);
          const appUser: AppUser = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: fbUser.displayName || fbUser.email || '',
            role: 'admin',
          };
          setUser(appUser);
        }
      } else {
        if (!isDemoMode) {
          setUser(null);
          setFirebaseUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    // Vérifier d'abord les comptes démo
    const demoAccount = DEMO_ACCOUNTS[email.toLowerCase()];
    if (demoAccount && demoAccount.password === password) {
      setUser(demoAccount.user);
      setIsDemoMode(true);
      localStorage.setItem('guemar_demo_user', JSON.stringify(demoAccount.user));
      return;
    }

    // Sinon tenter Firebase Auth
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      // Si Firebase Auth échoue et ce n'est pas un compte démo
      throw new Error('Email ou mot de passe incorrect');
    }
  };

  const signOut = async () => {
    if (isDemoMode) {
      setUser(null);
      setIsDemoMode(false);
      localStorage.removeItem('guemar_demo_user');
      return;
    }
    await firebaseSignOut(auth);
  };

  const value: AuthContextType = {
    user,
    firebaseUser,
    loading,
    signIn,
    signOut,
    isAdmin: user?.role === 'admin',
    isManager: user?.role === 'admin' || user?.role === 'manager',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
