# Cómo funciona CareMe Solicitudes

Este documento describe la aplicación de `test-pr1`: qué hace, cómo arrancarla en Visual Studio Code y en el teléfono, dónde vive el backend y cómo se habla con la base de datos.

La paleta visual es [https://coolors.co/86cb92-71b48d-404e7c-251f47-260f26](https://coolors.co/86cb92-71b48d-404e7c-251f47-260f26).

| Color | Uso |
| --- | --- |
| #86CB92 | Avatar del usuario y acentos |
| #71B48D | Botones de acción |
| #404E7C | Texto secundario |
| #251F47 | Barra de navegación y botón de ingreso |
| #260F26 | Texto principal |

## Piezas

Hay dos interfaces y un solo backend.

- `admin` es Next.js. Sirve la web del administrador y, en la misma aplicación, la API REST.
- `mobile` es Expo. Es la app del residente. Se abre en Expo Go o en el navegador.
- Las dos pantallas llaman a la misma API. Ninguna escribe en la base por su cuenta.

```text
Teléfono (Expo)  --HTTP Bearer-->  Next.js /api  --archivo JSON o Supabase-->
Navegador admin  --HTTP Bearer-->  Next.js /api  --archivo JSON o Supabase-->
```

## Cómo arrancarla en Visual Studio Code

Node debe ser 22. Abre dos terminales.

Terminal 1, API y administración. Escucha en todas las interfaces para que el teléfono pueda entrar:

```powershell
nvm use 22.24.0
cd C:\Users\juani\Escritorio\test-pr1\admin
npm run dev
```

En el PC abre [http://localhost:3000](http://localhost:3000).

Terminal 2, app del residente:

```powershell
nvm use 22.24.0
cd C:\Users\juani\Escritorio\test-pr1\mobile
npx expo start
```

Escanea el QR con Expo Go. El teléfono y el PC tienen que estar en la misma red Wi-Fi.

`mobile/.env` apunta la app a `http://192.168.20.8:3000`, la IP Wi-Fi de este PC. Si Windows cambia esa IP, actualiza `EXPO_PUBLIC_API_URL` y reinicia Expo. Desde el propio PC también puedes usar `npm run web`, pero en ese caso la URL del `.env` tiene que ser alcanzable desde el navegador del PC.

Usuarios demo:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@careme.local | Careme123! |
| Residente | residente@careme.local | Careme123! |
| Residente | residente2@careme.local | Careme123! |

Si cambias una contraseña desde Configuración, el valor de esta tabla deja de servir para esa cuenta.

## Flujo de una solicitud

1. El residente inicia sesión en la app móvil.
2. Registra tipo de servicio y descripción. El nombre y el apartamento salen de su perfil.
3. La API guarda la solicitud en estado Pendiente.
4. El administrador la ve en la web.
5. Al pulsar Iniciar proceso o Finalizar aparece un recuadro de confirmación. El cambio no se envía hasta confirmar.
6. Las únicas transiciones válidas son Pendiente a En proceso y En proceso a Finalizada. El backend las vuelve a validar.
7. El residente actualiza su lista y ve el nuevo estado. Solo ve sus propias solicitudes.

## Menú de usuario

En la barra superior, a la derecha, hay un círculo con el ícono de usuario. Al pulsarlo se abre un menú con dos opciones:

- Configuración abre otra página.
- Salir borra el token local y vuelve al login.

En Configuración se puede cambiar el nombre, el correo y la contraseña. El apartamento no se edita: sigue asociado al perfil y se copia a cada solicitud nueva.

## Dónde está el backend

El backend no es un servidor aparte. Vive dentro de Next.js, en las rutas de `admin/src/app/api`.

| Ruta HTTP | Archivo |
| --- | --- |
| POST /api/auth/login | admin/src/app/api/auth/login/route.ts |
| GET /api/auth/me | admin/src/app/api/auth/me/route.ts |
| PATCH /api/auth/perfil | admin/src/app/api/auth/perfil/route.ts |
| PATCH /api/auth/password | admin/src/app/api/auth/password/route.ts |
| GET y POST /api/solicitudes | admin/src/app/api/solicitudes/route.ts |
| GET /api/solicitudes/:id | admin/src/app/api/solicitudes/[id]/route.ts |
| PATCH /api/solicitudes/:id/estado | admin/src/app/api/solicitudes/[id]/estado/route.ts |

Cada archivo solo recibe la petición, lee el token y llama a la lógica. Esa lógica está separada:

| Responsabilidad | Archivo |
| --- | --- |
| Reglas de estado y validación | admin/src/lib/business.ts |
| Login y token | admin/src/lib/auth.ts |
| Nombre, correo y contraseña | admin/src/lib/profile.ts |
| Crear, listar y cambiar estado | admin/src/lib/store.ts |
| Usuarios demo | admin/src/lib/demo-users.ts |
| Cliente de Supabase | admin/src/lib/supabase.ts |
| Respuestas HTTP y CORS | admin/src/lib/http.ts |

`business.ts` no toca la base. Por eso las pruebas de `admin/src/lib/business.test.ts` pueden comprobar una transición válida y un salto rechazado sin levantar el servidor. Se corren con `npm test` dentro de `admin`.

La web administrativa está en `admin/src/app/login`, `admin/src/app/solicitudes` y `admin/src/app/configuracion`. El recuadro de confirmación está en `admin/src/components/confirm-dialog.tsx` y el menú del ícono en `admin/src/components/user-menu.tsx`.

La app móvil está en `mobile/src/app`. Su barra y el menú están en `mobile/src/components/app-bar.tsx`. Esa app solo hace `fetch` contra la API, en `mobile/src/lib/api.ts`.

## Cómo se comunica con la base de datos

Hay dos caminos. El código elige uno al arrancar, según si existen las variables de Supabase.

### Modo demo, el que está activo

`admin/.env.local` no tiene URL ni clave de Supabase. `isSupabaseConfigured()` devuelve falso y la API no abre PostgreSQL.

Los datos viven en archivos locales, ignorados por git:

- `admin/.data/usuarios.json`: cuentas, contraseñas demo, nombre, rol y apartamento.
- `admin/.data/solicitudes.json`: solicitudes.

La primera vez que falta un archivo, el servidor lo crea con los usuarios y dos solicitudes de ejemplo.

El login compara correo y contraseña contra `usuarios.json` y devuelve un token. El token guarda el id del usuario y una fecha de expiración, firmados con `DEMO_AUTH_SECRET`. Cada petición protegida verifica esa firma y vuelve a leer el usuario del archivo, así un cambio de nombre se ve en la siguiente llamada.

Crear, listar y cambiar estado leen y reescriben `solicitudes.json`. Si el residente cambia su nombre, las solicitudes ya guardadas actualizan `residente_nombre`.

Este modo sirve para practicar sin el proyecto de CareMe.

### Modo Supabase, el de la prueba real

Cuando `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` tienen valor, la misma API deja los archivos y usa `@supabase/supabase-js`.

1. El login llama a `auth.signInWithPassword`. Supabase Auth valida la cuenta y devuelve un JWT.
2. La API pide la fila de `public.perfiles`. Ahí están el rol, el nombre y el apartamento.
3. Las solicitudes se leen y escriben en `public.solicitudes` enviando el JWT en `Authorization`.
4. PostgreSQL aplica las políticas RLS de `supabase/schema.sql`. Sin sesión no hay acceso. Un residente solo ve e inserta sus solicitudes, y la inserción obliga estado Pendiente. Un residente no puede actualizar el estado. Un administrador puede ver y actualizar las solicitudes.
5. Un trigger actualiza `fecha_actualizacion` en cada cambio de solicitud.
6. Otro trigger impide que un update de perfil cambie el rol o el apartamento. El usuario sí puede cambiar su nombre, porque la política `perfiles_update_own` solo deja tocar su propia fila.
7. El cambio de contraseña y de correo pasa por `auth.updateUser`, después de comprobar la contraseña actual.

La API sigue validando rol y transición de estado en TypeScript. RLS es la segunda barrera, en la base.

Para activar este modo: ejecuta `supabase/schema.sql`, crea los usuarios en Auth con su fila en `perfiles` y completa `admin/.env.local`. Las pantallas siguen llamando a `/api`.

## Referencias

- Contrato HTTP: `openapi.yaml`
- Explicación de cada endpoint: `docs/API.md`
- Pruebas: dentro de `admin`, `npm test`
