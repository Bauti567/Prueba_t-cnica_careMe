"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredUser, getToken } from "@/lib/client-auth";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    const usuario = getStoredUser();
    if (token && usuario?.rol === "administrador") {
      router.replace("/solicitudes");
      return;
    }
    router.replace("/login");
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center text-slate-600">
      Cargando plataforma administrativa...
    </main>
  );
}
