import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { AppBar } from "@/components/app-bar";
import { colors } from "@/constants/colors";
import { listarSolicitudes } from "@/lib/api";
import { getStoredUser } from "@/lib/session";
import { ETIQUETAS_ESTADO, ETIQUETAS_TIPO, type Solicitud, type UsuarioSesion } from "@/lib/types";

export default function SolicitudesScreen() {
  const [items, setItems] = useState<Solicitud[]>([]);
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setError("");
    try {
      const current = await getStoredUser();
      if (!current || current.rol !== "residente") {
        router.replace("/login");
        return;
      }
      setUsuario(current);
      const result = await listarSolicitudes();
      setItems(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron consultar las solicitudes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  return (
    <View style={styles.screen}>
      <AppBar title="Mis solicitudes" usuario={usuario} />
      <View style={styles.container}>
        <Text style={styles.hello}>
          {usuario ? `${usuario.nombre} · Apto ${usuario.apartamento ?? ""}` : ""}
        </Text>
        <Text style={styles.caption}>Desliza hacia abajo para actualizar el estado.</Text>

        <Pressable style={styles.button} onPress={() => router.push("/nueva")}>
          <Text style={styles.buttonText}>Registrar solicitud</Text>
        </Pressable>

        {loading ? <ActivityIndicator color={colors.indigo} style={{ marginTop: 24 }} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void cargar();
              }}
            />
          }
          ListEmptyComponent={
            !loading && !error ? (
              <Text style={styles.empty}>Todavía no tienes solicitudes registradas.</Text>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{ETIQUETAS_TIPO[item.tipo_servicio]}</Text>
              <Text style={styles.cardBody}>{item.descripcion}</Text>
              <Text style={styles.meta}>
                {ETIQUETAS_ESTADO[item.estado]} · {new Date(item.fecha_creacion).toLocaleString("es-CO")}
              </Text>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  container: { flex: 1, padding: 16 },
  hello: { fontSize: 18, fontWeight: "700", color: colors.ink },
  caption: { color: colors.slate, marginTop: 4, marginBottom: 16 },
  button: {
    backgroundColor: colors.sage,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  buttonText: { color: colors.ink, fontWeight: "800" },
  error: { color: colors.danger, marginBottom: 12 },
  empty: { color: colors.slate, textAlign: "center", marginTop: 32 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E4E8E4",
  },
  cardTitle: { fontWeight: "800", color: colors.ink },
  cardBody: { marginTop: 6, color: colors.slate },
  meta: { marginTop: 8, color: colors.indigo, fontWeight: "700" },
});
