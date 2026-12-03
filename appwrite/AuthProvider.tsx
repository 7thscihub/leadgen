import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
    AuthUser,
    authErrorMessage,
    createAccount,
    isUnauthenticated,
    login,
    logout
} from "./auth";
import { getAccount } from "./client";

type AuthContextValue = {
    user: AuthUser | null;
    loading: boolean;
    error: string | null;
    signUp: (name: string, email: string, password: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    retry: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshUser = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setUser(await getAccount().get());
        } catch (reason) {
            setUser(null);
            if (!isUnauthenticated(reason)) {
                setError(authErrorMessage(reason));
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshUser();
    }, [refreshUser]);

    const signUp = useCallback(async (name: string, email: string, password: string) => {
        setUser(await createAccount(name, email, password));
    }, []);

    const signIn = useCallback(async (email: string, password: string) => {
        setUser(await login(email, password));
    }, []);

    const signOut = useCallback(async () => {
        await logout();
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, loading, error, signUp, signIn, signOut, retry: refreshUser }),
        [user, loading, error, signUp, signIn, signOut, refreshUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider.");
    return context;
}
