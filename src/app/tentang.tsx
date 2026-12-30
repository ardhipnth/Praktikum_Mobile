import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, FONTS, RADIUS } from "../constants/theme";

export default function Tentang() {
  return (
    <View style={s.container}>
      <Text style={s.title}>Kampus Market</Text>
      <Text style={s.desc}>
        Aplikasi jual beli barang bekas antar mahasiswa. Dibuat untuk Praktikum
        Pemrograman Mobile.
      </Text>
      <Pressable style={s.button} onPress={() => router.back()}>
        <Text style={s.buttonText}>Kembali</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  desc: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginBottom: 20,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: RADIUS.md,
    alignItems: "center",
  },
  buttonText: { color: COLORS.white, fontFamily: FONTS.bold },
});
