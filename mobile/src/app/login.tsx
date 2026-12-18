import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { colors } from "@/constants/colors";
import { login } from "@/lib/api";
import { saveSession } from "@/lib/session";

export default function LoginScreen() {
  const [email, setEmail] = useState("residente@careme.local");
  const [password, setPassword] = useState("Careme123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError("");
    setLoading(true);
    try {
      const result = await login(email.trim(), password);
      if (result.usuario.rol !== "residente") {
        throw new Error("Esta aplicación es solo para residentes.");
      }
      await saveSession(result.token, result.usuario);
      router.replace("/solicitudes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Las credenciales ingresadas son incorrectas.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>CareMe</Text>
      <Text style={styles.title}>Solicitudes de mantenimiento</Text>
      <Text style={styles.subtitle}>Ingresa con tu cuenta de residente.</Text>

      <Text style={styles.label}>Correo</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Contraseña</Text>
      <TextInput style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.button} onPress={() => void onSubmit()} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Ingresar</Text>}
      </Pressable>

      <Text style={styles.hint}>Demo: residente@careme.local / Careme123!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: colors.canvas },
  kicker: { color: colors.sage, fontWeight: "800", marginBottom: 8 },
  title: { fontSize: 28, fontWeight: "800", color: colors.ink },
  subtitle: { marginTop: 8, marginBottom: 24, color: colors.slate },
  label: { fontWeight: "700", marginBottom: 6, color: colors.ink },
  input: {
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    backgroundColor: colors.white,
    color: colors.ink,
  },
  error: { color: colors.danger, marginBottom: 12 },
  button: {
    backgroundColor: colors.indigo,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: { color: colors.white, fontWeight: "800" },
  hint: { marginTop: 16, color: colors.slate, fontSize: 12 },
});
