import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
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
                    <Ionicons name="storefront" size={56} color="#2563eb" />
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
    flex: { flex: 1, backgroundColor: "#f1f5f9" },
    container: { flexGrow: 1, padding: 24, justifyContent: "center" },
    header: { marginBottom: 20 },
    title: { fontSize: 26, fontWeight: "bold", color: "#0f172a", marginTop: 8 },
    subtitle: { fontSize: 15, color: "#64748b", marginTop: 2 },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fee2e2",
        borderWidth: 1,
        borderColor: "#fca5a5",
        padding: 10,
        borderRadius: 10,
        marginBottom: 14,
        gap: 8,
    },
    errorText: { color: "#b91c1c", fontSize: 13, flex: 1 },
    field: { marginBottom: 12 },
    label: { fontSize: 13, fontWeight: "600", color: "#0f172a", marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: "#2563eb",
        backgroundColor: "white",
        padding: 12,
        borderRadius: 10,
    },
    passwordRow: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#2563eb",
        backgroundColor: "white",
        borderRadius: 10,
    },
    passwordInput: { flex: 1, padding: 12 },
    eyeButton: { paddingHorizontal: 12 },
    button: { backgroundColor: "#2563eb", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 6 },
    buttonText: { color: "white", fontWeight: "bold", fontSize: 15 },
    toggle: { color: "#2563eb", textAlign: "center", marginTop: 16 },
});
