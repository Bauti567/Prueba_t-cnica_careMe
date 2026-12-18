import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { AppBar } from "@/components/app-bar";
import { colors } from "@/constants/colors";
import { actualizarPerfil, cambiarPassword } from "@/lib/api";
import { getStoredUser, updateStoredUser } from "@/lib/session";
import type { UsuarioSesion } from "@/lib/types";

export default function ConfiguracionScreen() {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void getStoredUser().then((current) => {
      if (!current || current.rol !== "residente") {
        router.replace("/login");
        return;
      }
      setUsuario(current);
      setNombre(current.nombre);
      setEmail(current.email);
    });
  }, []);

  async function guardarDatos() {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const result = await actualizarPerfil(nombre.trim(), email.trim());
      await updateStoredUser(result.data);
      setUsuario(result.data);
      setMessage("Datos personales actualizados.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar el perfil.");
    } finally {
      setSaving(false);
    }
  }

  async function guardarPassword() {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await cambiarPassword(passwordActual, passwordNueva);
      setPasswordActual("");
      setPasswordNueva("");
      setMessage("Contraseña actualizada. Úsala en el próximo inicio de sesión.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la contraseña.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.screen}>
      <AppBar title="Configuración" usuario={usuario} back />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.help}>
          Actualiza tu nombre, correo y contraseña. El apartamento queda asociado a tu perfil y no se edita aquí.
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.ok}>{message}</Text> : null}
        <Text style={styles.section}>Datos personales</Text>
        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />
        <Text style={styles.label}>Correo</Text>
        <TextInput style={styles.input} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Pressable style={styles.buttonDark} onPress={() => void guardarDatos()} disabled={saving}>
          {saving ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonDarkText}>Guardar datos</Text>}
        </Pressable>
        <Text style={styles.section}>Contraseña</Text>
        <Text style={styles.label}>Contraseña actual</Text>
        <TextInput style={styles.input} secureTextEntry value={passwordActual} onChangeText={setPasswordActual} />
        <Text style={styles.label}>Nueva contraseña</Text>
        <TextInput style={styles.input} secureTextEntry value={passwordNueva} onChangeText={setPasswordNueva} />
        <Pressable style={styles.button} onPress={() => void guardarPassword()} disabled={saving}>
          <Text style={styles.buttonText}>Actualizar contraseña</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  container: { padding: 16, paddingBottom: 40 },
  help: { color: colors.slate, marginBottom: 12 },
  error: { color: colors.danger, marginBottom: 8 },
  ok: { color: colors.indigo, marginBottom: 8, fontWeight: "700" },
  section: { marginTop: 12, marginBottom: 8, fontSize: 18, fontWeight: "800", color: colors.ink },
  label: { fontWeight: "700", marginBottom: 6, color: colors.ink },
  input: { borderWidth: 1, borderColor: colors.sage, borderRadius: 10, backgroundColor: colors.white, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 },
  button: { backgroundColor: colors.sage, borderRadius: 12, paddingVertical: 12, alignItems: "center", marginTop: 4 },
  buttonText: { color: colors.ink, fontWeight: "800" },
  buttonDark: { backgroundColor: colors.indigo, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  buttonDarkText: { color: colors.white, fontWeight: "800" },
});
