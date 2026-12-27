import { supabase } from "../lib/supabase";
import { Profile } from "../types/profile";

export const getMyProfile = async (): Promise<Profile | null> => {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
        return null;
    }

    const { data, error } = await supabase
        .from("profiles")
        .select("id, name, role")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {
        throw new Error(error.message);
    }

    return (data as Profile | null) ?? null;
};
