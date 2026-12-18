import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { getStoredUser, getToken } from "@/lib/session";

export default function IndexScreen() {
  useEffect(() => {
    async function redirect() {
      const token = await getToken();
      const usuario = await getStoredUser();
      if (token && usuario?.rol === "residente") {
        router.replace("/solicitudes");
        return;
      }
      router.replace("/login");
    }

    void redirect();
  }, []);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator color="#0f766e" />
    </View>
  );
}
