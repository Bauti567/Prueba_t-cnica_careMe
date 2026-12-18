"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { UsuarioSesion } from "@/lib/types";

export function UserMenu({
  usuario,
  onLogout,
}: {
  usuario: UsuarioSesion;
  onLogout: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label="Menú de usuario"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#86CB92] text-[#260F26]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M5 19.2c1.4-3 3.8-4.5 7-4.5s5.6 1.5 7 4.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-[#404E7C]/15">
          <p className="border-b border-[#404E7C]/10 px-3 py-2 text-xs text-[#404E7C]">
            {usuario.nombre}
          </p>
          <button
            type="button"
            className="block w-full px-3 py-2 text-left text-sm text-[#260F26] hover:bg-[#86CB92]/25"
            onClick={() => {
              setOpen(false);
              router.push("/configuracion");
            }}
          >
            Configuración
          </button>
          <button
            type="button"
            className="block w-full px-3 py-2 text-left text-sm text-[#260F26] hover:bg-[#86CB92]/25"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            Salir
          </button>
        </div>
      ) : null}
    </div>
  );
}
