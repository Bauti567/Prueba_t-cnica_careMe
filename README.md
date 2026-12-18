# CareMe · Gestión de solicitudes de mantenimiento

Primera build de práctica del reto Full Stack. Incluye:

- App móvil para residentes (`mobile`, Expo + TypeScript)
- Plataforma web administrativa (`admin`, Next.js + TypeScript)
- API REST en Next.js
- Script SQL para PostgreSQL / Supabase
- Pruebas de transiciones de estado

Esta build arranca en **modo demo local**, porque CareMe entrega el entorno de Supabase el día de la evaluación. Así se puede probar el flujo completo sin credenciales externas.

## Requisitos

- Node.js 22 (en este PC: `nvm use 22.24.0`)
- npm

## Instalación

```powershell
nvm use 22.24.0
cd C:\Users\juani\Escritorio\test-pr1\admin
npm install
cd ..\mobile
npm install
```

## Ejecución

Terminal 1, backend y administración:

```powershell
cd C:\Users\juani\Escritorio\test-pr1\admin
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Terminal 2, app de residentes:

```powershell
cd C:\Users\juani\Escritorio\test-pr1\mobile
npm run web
```

También puedes usar Expo Go con `npm start`. En un celular físico cambia `EXPO_PUBLIC_API_URL` a la IP local del PC.

## Usuarios de prueba (modo demo)

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@careme.local | Careme123! |
| Residente | residente@careme.local | Careme123! |
| Residente | residente2@careme.local | Careme123! |

## Flujo para probar

1. Entra a la app móvil como residente y registra una solicitud.
2. Entra a la web como administrador y pásala de Pendiente a En proceso, luego a Finalizada.
3. Vuelve a la app móvil y actualiza la lista: el residente debe ver el nuevo estado.

## API

El contrato está en `openapi.yaml` y la explicación de cada endpoint en `docs/API.md`. El funcionamiento completo, el backend y la base de datos están en `FUNCIONAMIENTO.md`.

## Base de datos y Supabase

Cuando existan credenciales reales:

1. Ejecuta `supabase/schema.sql` en el SQL Editor.
2. Crea usuarios en Supabase Auth y sus filas en `public.perfiles`.
3. Completa `admin/.env.local` con `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y, si aplica, `SUPABASE_SERVICE_ROLE_KEY`.

Si esas variables están vacías, el backend usa `admin/.data/usuarios.json` y `admin/.data/solicitudes.json`.

## Pruebas

```powershell
cd C:\Users\juani\Escritorio\test-pr1\admin
npm test
```

Cubren una transición válida y el rechazo de una transición no permitida.

## Funcionalidades de esta build

Implementado:

- Login de residente y administrador
- Registro de solicitudes
- Listado propio del residente con actualización
- Listado administrativo con filtro por estado
- Cambio de estado según reglas de negocio
- Validaciones y códigos HTTP en el backend
- SQL con RLS
- Pruebas automatizadas de transiciones

Pendiente para el día de la evaluación:

- Conectar el proyecto de Supabase que entregue CareMe
- Sustituir los usuarios demo por los usuarios de prueba oficiales

## Inteligencia artificial

Esta primera build se generó con asistencia de IA (Cursor / Grok) a partir del enunciado de CareMe.
