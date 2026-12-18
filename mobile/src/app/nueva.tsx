import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { colors } from "@/constants/colors";
import { crearSolicitud } from "@/lib/api";
import { getStoredUser } from "@/lib/session";
import { ETIQUETAS_TIPO, TIPOS_SERVICIO, type TipoServicio, type UsuarioSesion } from "@/lib/types";

export default function NuevaSolicitudScreen() {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [tipo, setTipo] = useState<TipoServicio | "">("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void getStoredUser().then((value) => {
      if (!value || value.rol !== "residente") {
        router.replace("/login");
        return;
      }
      setUsuario(value);
    });
  }, []);

  async function onSubmit() {
    setError("");
    setSuccess("");

    if (!tipo) {
      setError("Selecciona un tipo de servicio.");
      return;
    }
    if (descripcion.trim().length < 8) {
      setError("Describe el problema con al menos 8 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await crearSolicitud(tipo, descripcion.trim());
      setSuccess("La solicitud se registró correctamente.");
      setTimeout(() => router.replace("/solicitudes"), 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar la solicitud.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nombre del residente</Text>
      <Text style={styles.readonly}>{usuario?.nombre ?? "..."}</Text>

      <Text style={styles.label}>Apartamento</Text>
      <Text style={styles.readonly}>{usuario?.apartamento ?? "..."}</Text>

      <Text style={styles.label}>Tipo de servicio</Text>
      <View style={styles.tipos}>
        {TIPOS_SERVICIO.map((item) => (
          <Pressable
            key={item}
            onPress={() => setTipo(item)}
            style={[styles.chip, tipo === item && styles.chipActive]}
          >
            <Text style={[styles.chipText, tipo === item && styles.chipTextActive]}>
              {ETIQUETAS_TIPO[item]}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Descripción del problema</Text>
      <TextInput
        style={styles.textarea}
        multiline
        value={descripcion}
        onChangeText={setDescripcion}
        placeholder="Describe el problema de mantenimiento"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {success ? <Text style={styles.success}>{success}</Text> : null}

      <Pressable style={styles.button} onPress={() => void onSubmit()} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enviar solicitud</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.canvas },
  label: { fontWeight: "700", marginBottom: 6, color: colors.ink },
  readonly: {
    backgroundColor: "#E7EEE8",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    color: colors.slate,
  },
  tipos: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.indigo, borderColor: colors.indigo },
  chipText: { color: colors.ink },
  chipTextActive: { color: colors.white, fontWeight: "700" },
  textarea: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.sage,
    borderRadius: 10,
    padding: 12,
    textAlignVertical: "top",
    backgroundColor: colors.white,
    marginBottom: 14,
    color: colors.ink,
  },
  error: { color: colors.danger, marginBottom: 12 },
  success: { color: colors.indigo, marginBottom: 12, fontWeight: "700" },
  button: {
    backgroundColor: colors.sage,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: { color: colors.ink, fontWeight: "800" },
});
