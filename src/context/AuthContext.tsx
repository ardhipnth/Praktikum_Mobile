import { Session, User } from "@supabase/supabase-js";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Profile } from "../types/profile";

type AuthContextValue = {
    user: User | null;
    session: Session | null;
    loading: boolean;
    profile: Profile | null;
    isAdmin: boolean;
};

const AuthContext = createContext<AuthContextValue>({
    user: null,
    session: null,
    loading: true,
    profile: null,
    isAdmin: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [profile] = useState<Profile | null>(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
            setLoading(false);
        });

        const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
            console.log("Auth Event Fired:", event);
            setSession(newSession);
        });

        return () => listener.subscription.unsubscribe();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user: session?.user ?? null,
                session,
                loading,
                profile,
                isAdmin: profile?.role === "admin",
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
