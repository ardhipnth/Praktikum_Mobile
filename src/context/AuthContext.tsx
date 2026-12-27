import { Session, User } from "@supabase/supabase-js";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { getMyProfile } from "../services/profileService";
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
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const loadProfileSafe = async (): Promise<Profile | null> => {
        try {
            return await getMyProfile();
        } catch {
            return null;
        }
    };

    useEffect(() => {
        let active = true;

        supabase.auth.getSession().then(async ({ data }) => {
            if (!active) return;
            setSession(data.session);
            if (data.session?.user) {
                const prof = await loadProfileSafe();
                if (active) setProfile(prof);
            } else {
                setProfile(null);
            }
            if (active) setLoading(false);
        });

        const { data: listener } = supabase.auth.onAuthStateChange(async (event, newSession) => {
            console.log("Auth Event Fired:", event);
            if (!active) return;
            setSession(newSession);
            if (newSession?.user) {
                const prof = await loadProfileSafe();
                if (active) setProfile(prof);
            } else {
                setProfile(null);
            }
        });

        return () => {
            active = false;
            listener.subscription.unsubscribe();
        };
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
