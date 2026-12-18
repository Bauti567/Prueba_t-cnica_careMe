# API de solicitudes

Contrato: `openapi.yaml`. Base local: `http://localhost:3000`. Desde el teléfono, en la Wi-Fi actual, la misma API está en `http://192.168.20.8:3000`.

Todas las rutas salvo el login piden este encabezado:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

Un error siempre llega así:

```json
{ "error": "mensaje para la pantalla", "code": "CODIGO" }
```

## Autenticación

`POST /api/auth/login`

```json
{ "email": "residente@careme.local", "password": "Careme123!" }
```

Respuesta 200: `{ "token": "...", "usuario": { "id", "email", "rol", "nombre", "apartamento" } }`.

401 `CREDENCIALES_INVALIDAS` si el correo o la contraseña no coinciden.

`GET /api/auth/me` devuelve `{ "usuario": ... }` de la sesión.

## Perfil

`PATCH /api/auth/perfil`

```json
{ "nombre": "Ana Pérez", "email": "residente@careme.local" }
```

Cambia nombre y correo. El apartamento y el rol no viajan en este cuerpo y el backend no los modifica. 409 `EMAIL_EN_USO` si otro usuario ya tiene ese correo.

`PATCH /api/auth/password`

```json
{ "password_actual": "Careme123!", "password_nueva": "NuevaClave123" }
```

La nueva contraseña debe tener al menos 8 caracteres y ser distinta de la actual. 401 `PASSWORD_INCORRECTA` si la actual no coincide. Respuesta correcta: `{ "ok": true }`.

## Solicitudes

`POST /api/solicitudes` — solo residente.

```json
{ "tipo_servicio": "plomeria", "descripcion": "Fuga constante en el lavaplatos." }
```

El backend pone el id, el residente, el apartamento, el estado `pendiente` y las fechas. 201 devuelve `{ "data": solicitud }`. 403 `SIN_PERMISO` si entra un administrador.

`GET /api/solicitudes` y `GET /api/solicitudes?estado=pendiente|en_proceso|finalizada`.

El residente recibe solo las suyas. El administrador recibe las del edificio. Respuesta: `{ "data": [ ... ] }`.

`GET /api/solicitudes/:id` devuelve una. 404 `NO_ENCONTRADA` si no existe. 403 si existe y el residente no es el dueño.

`PATCH /api/solicitudes/:id/estado`

```json
{ "estado": "en_proceso" }
```

Solo administrador. Transiciones válidas:

| Actual | Siguiente permitido |
| --- | --- |
| pendiente | en_proceso |
| en_proceso | finalizada |
| finalizada | ninguna |

Cualquier otro salto responde 400 `TRANSICION_NO_PERMITIDA`.

## Quién llama a quién

La web y la app móvil no abren la base. Llaman a estos endpoints. El código que decide demo o Supabase está en `admin/src/lib/store.ts` y `admin/src/lib/profile.ts`.
