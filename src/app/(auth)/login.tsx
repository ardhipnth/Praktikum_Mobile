import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { COLORS, FONTS, RADIUS } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

const formatAuthError = (message: string): string => {
    const lower = message.toLowerCase();
    if (lower.includes("invalid login credentials")) {
        return "Email atau kata sandi salah.";
    }
    if (lower.includes("user already registered")) {
        return "Email sudah terdaftar. Silakan masuk.";
    }
    if (lower.includes("email not confirmed")) {
        return "Email belum diverifikasi. Cek kotak masuk Anda.";
    }
    if (lower.includes("invalid email")) {
        return "Format email tidak valid.";
    }
    return message;
};

export default function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [name, setName] = useState<string>("");
    const [isRegistering, setIsRegistering] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleAuth = async () => {
        const cleanEmail = email.trim();
        const cleanName = name.trim();
        setErrorMsg(null);

        if (!cleanEmail || !password || (isRegistering && !cleanName)) {
            setErrorMsg("Isi semua kolom yang diperlukan.");
            return;
        }
        if (password.length < 6) {
            setErrorMsg("Kata sandi minimal 6 karakter.");
            return;
        }

        setLoading(true);
        try {
            if (isRegistering) {
                const { data, error } = await supabase.auth.signUp({
                    email: cleanEmail,
                    password,
                    // Role ditentukan oleh trigger/default tabel profiles di Supabase, bukan dari metadata client
                    options: { data: { name: cleanName } },
                });
                if (error) throw error;

                if (!data.session) {
                    Alert.alert("Cek email", "Kami mengirim tautan verifikasi ke emailmu.");
                    setIsRegistering(false);
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: cleanEmail,
                    password,
                });
                if (error) throw error;
            }
        } catch (err) {
            const msg = err instanceof Error ? formatAuthError(err.message) : "Terjadi kesalahan";
            setErrorMsg(msg);
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsRegistering((prev) => !prev);
        setErrorMsg(null);
    };

    return (
        <KeyboardAvoidingView
            style={s.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={s.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={s.header}>
                    <Image
                        source={require("../../../assets/images/icon.png")}
                        style={s.logo}
                        resizeMode="contain"
                    />
                    <Text style={s.title}>Kampus Market</Text>
                    <Text style={s.subtitle}>
                        {isRegistering ? "Buat akun baru" : "Masuk ke akunmu"}
                    </Text>
                </View>

                {errorMsg && (
                    <View style={s.errorBox}>
                        <Ionicons name="alert-circle-outline" size={18} color="#b91c1c" />
                        <Text style={s.errorText}>{errorMsg}</Text>
                    </View>
                )}

                {isRegistering && (
                    <View style={s.field}>
                        <Text style={s.label}>Nama panggilan</Text>
                        <TextInput
                            placeholder="Contoh: Budi"
                            placeholderTextColor={COLORS.textMuted}
                            style={s.input}
                            value={name}
                            onChangeText={(text) => {
                                setName(text);
                                if (errorMsg) setErrorMsg(null);
                            }}
                            autoCapitalize="words"
                        />
                    </View>
                )}

                <View style={s.field}>
                    <Text style={s.label}>Email</Text>
                    <TextInput
                        placeholder="nama@kampus.ac.id"
                        placeholderTextColor={COLORS.textMuted}
                        style={s.input}
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            if (errorMsg) setErrorMsg(null);
                        }}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>

                <View style={s.field}>
                    <Text style={s.label}>Kata sandi</Text>
                    <View style={s.passwordRow}>
                        <TextInput
                            placeholder="Minimal 6 karakter"
                            placeholderTextColor={COLORS.textMuted}
                            style={s.passwordInput}
                            value={password}
                            onChangeText={(text) => {
                                setPassword(text);
                                if (errorMsg) setErrorMsg(null);
                            }}
                            secureTextEntry={!showPassword}
                            autoCapitalize="none"
                        />
                        <Pressable
                            onPress={() => setShowPassword((prev) => !prev)}
                            hitSlop={8}
                            style={s.eyeButton}
                            accessibilityLabel={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                        >
                            <Ionicons
                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                size={22}
                                color="#64748b"
                            />
                        </Pressable>
                    </View>
                </View>

                <Pressable
                    style={[s.button, loading && { opacity: 0.6 }]}
                    onPress={handleAuth}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={s.buttonText}>{isRegistering ? "Daftar" : "Masuk"}</Text>
                    )}
                </Pressable>

                <Pressable onPress={toggleMode} disabled={loading}>
                    <Text style={s.toggle}>
                        {isRegistering ? "Sudah punya akun? Masuk di sini" : "Belum punya akun? Daftar di sini"}
                    </Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const s = StyleSheet.create({
    flex: { flex: 1, backgroundColor: COLORS.background },
    container: { flexGrow: 1, padding: 24, justifyContent: "center" },
    header: { marginBottom: 20 },
    logo: { width: 64, height: 64, borderRadius: RADIUS.card },
    title: { fontSize: 26, fontFamily: FONTS.bold, color: COLORS.textPrimary, marginTop: 10 },
    subtitle: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textMuted, marginTop: 2 },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.dangerSoft,
        borderWidth: 1,
        borderColor: "#fca5a5",
        padding: 10,
        borderRadius: RADIUS.md,
        marginBottom: 14,
        gap: 8,
    },
    errorText: { color: COLORS.danger, fontSize: 13, fontFamily: FONTS.medium, flex: 1 },
    field: { marginBottom: 12 },
    label: { fontSize: 13, fontFamily: FONTS.semibold, color: COLORS.textPrimary, marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.surface,
        color: COLORS.textPrimary,
        padding: 12,
        borderRadius: RADIUS.md,
        fontFamily: FONTS.regular,
    },
    passwordRow: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.md,
    },
    passwordInput: { flex: 1, padding: 12, color: COLORS.textPrimary },
    eyeButton: { paddingHorizontal: 12 },
    button: { backgroundColor: COLORS.primary, padding: 14, borderRadius: RADIUS.md, alignItems: "center", marginTop: 6 },
    buttonText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 15 },
    toggle: { color: COLORS.primary, fontFamily: FONTS.medium, textAlign: "center", marginTop: 16 },
});
