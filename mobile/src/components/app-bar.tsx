import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { colors } from "@/constants/colors";
import { clearSession } from "@/lib/session";
import type { UsuarioSesion } from "@/lib/types";

export function AppBar({
  title,
  usuario,
  back = false,
}: {
  title: string;
  usuario?: UsuarioSesion | null;
  back?: boolean;
}) {
  const [open, setOpen] = useState(false);

  async function salir() {
    setOpen(false);
    await clearSession();
    router.replace("/login");
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <View style={styles.left}>
          {back ? (
            <Pressable onPress={() => router.back()} hitSlop={8}>
              <Text style={styles.back}>←</Text>
            </Pressable>
          ) : null}
          <View>
            <Text style={styles.kicker}>CareMe</Text>
            <Text style={styles.title}>{title}</Text>
          </View>
        </View>
        {usuario ? (
          <Pressable
            accessibilityLabel="Menú de usuario"
            onPress={() => setOpen((value) => !value)}
            style={styles.avatar}
          >
            <Text style={styles.avatarIcon}>👤</Text>
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <View style={styles.menu}>
          <Text style={styles.menuName}>{usuario?.nombre}</Text>
          <Pressable
            style={styles.item}
            onPress={() => {
              setOpen(false);
              router.push("/configuracion");
            }}
          >
            <Text style={styles.itemText}>Configuración</Text>
          </Pressable>
          <Pressable style={styles.item} onPress={() => void salir()}>
            <Text style={styles.itemText}>Salir</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { zIndex: 20 },
  bar: {
    backgroundColor: colors.indigo,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  back: { color: colors.white, fontSize: 22, fontWeight: "700" },
  kicker: { color: colors.mint, fontSize: 11, fontWeight: "700" },
  title: { color: colors.white, fontSize: 18, fontWeight: "700" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarIcon: { fontSize: 18 },
  menu: {
    position: "absolute",
    right: 12,
    top: 62,
    width: 190,
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 8,
  },
  menuName: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: colors.slate,
    fontSize: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E6E8F0",
  },
  item: { paddingHorizontal: 12, paddingVertical: 12 },
  itemText: { color: colors.ink, fontWeight: "600" },
});
