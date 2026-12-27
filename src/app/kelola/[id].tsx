import { StyleSheet, Text, View } from "react-native";

export default function KelolaBarang() {
    return (
        <View style={s.container}>
            <Text style={s.text}>Kelola Barang</Text>
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f1f5f9" },
    text: { fontSize: 16, color: "#0f172a" },
});
