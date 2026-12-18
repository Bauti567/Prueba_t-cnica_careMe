"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/client-auth";
import type { UsuarioSesion } from "@/lib/types";
import { UserMenu } from "./user-menu";

export function AppShell({
  title,
  usuario,
  children,
}: {
  title: string;
  usuario: UsuarioSesion | null;
  children: ReactNode;
}) {
  const router = useRouter();

  function salir() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#F4F7F3] text-[#260F26]">
      <header className="bg-[#251F47] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#86CB92]">CareMe</p>
            <h1 className="text-xl font-semibold">{title}</h1>
          </div>
          {usuario ? <UserMenu usuario={usuario} onLogout={salir} /> : null}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
