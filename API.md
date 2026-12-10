# Documentación de la API

La API es REST y responde en formato JSON. Está hecha con **Express** y **Mongoose** (MongoDB).

- **URL local:** `http://localhost:8080/robiotics`
- **URL publicada:** `https://backendrobiotics.onrender.com/robiotics`

Todas las rutas de este documento van después de esa URL base. Por ejemplo, `GET /org/traertodos`
se llama en `https://backendrobiotics.onrender.com/robiotics/org/traertodos`.

## Convenciones

- **Parámetros:** en las rutas `GET` se envían en la URL (query string, `?code=1&activo=true`).
  En `POST`, `PUT` y `DELETE` se envían en el cuerpo, en JSON, con el header `Content-Type: application/json`.
- **Bajas lógicas:** los `remove` no borran el registro: lo marcan con `activo: false`.
  Los listados aceptan el parámetro `activo=true` para traer solo los activos.
- **Códigos:** se identifica cada registro por su `code` numérico, que el backend asigna solo
  al crearlo (el siguiente al mayor existente).

## Autenticación y niveles de acceso

- **Login:** `GET /usuarios/validar?user=...&password=...` → `{ data: true, token, profile }`.
  El backend genera un **token** nuevo en cada login y lo guarda en el usuario.
- **Uso del token:** las rutas protegidas reciben el token como parámetro `token` en la URL.
  Si el token no existe, responden `{ data: [], message: "Token no válidado" }`.
- **Niveles:** cada usuario tiene un `profile`:

  | Perfil | Qué puede usar en el frontend |
  | --- | --- |
  | `user` | Pacientes, nueva intervención, búsqueda de intervenciones, resultados |
  | administrador (otro perfil) | Órganos, doctores, búsqueda de intervenciones |

## Formato de las respuestas

Respuesta habitual:

```json
{ "data": [ ... ], "message": "texto para mostrar" }
```

Errores de validación y de negocio:

| Código | Cuándo | Ejemplo de `message` |
| --- | --- | --- |
| `400` | Faltan datos o tienen un formato inválido | `"Nombre y apellido son obligatorios"` |
| `404` | El registro a modificar o eliminar no existe | `"Médico no encontrado"` |
| `409` | Dato repetido (matrícula de doctor, nombre de órgano) | `"La matrícula 103993 ya pertenece a Victor Von Doom"` |
| `500` | Error inesperado del servidor o de la base | `"Error al crear el médico"` |

Las búsquedas sin resultados responden `200` con `data: []` y `message: "No hay coincidencias"`.

## Endpoints (29)

La columna **Acceso** indica si la ruta pide el token (**con sesión**) o se puede usar sin login (**público**).

### Usuarios

Login, cambio de contraseña y sesión

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/usuarios/validar` | público | Iniciar sesión. Parámetros: `user`, `password` |
| `PUT` | `/usuarios/pwdUpdate` | público | Cambiar la contraseña. Body: `user`, `passwordold`, `passwordnew` |
| `POST` | `/usuarios/logout` | público | Cerrar la sesión |
| `GET` | `/usuarios/validToken` | público | Verificar un token. Devuelve `user` y `profile` si es válido |
| `GET` | `/usuarios/userLogged` | público | Indica si hay una sesión iniciada y con qué perfil |
| `GET` | `/usuarios/datos` | público | Datos del usuario de la sesión (`user`, `profile`) |

**Ejemplo: login correcto**

```
GET /usuarios/validar?user=luke&password=luk
```
```json
{ "data": true, "token": "770af9fb367b9392605d9430748519bf4e0ca082", "profile": "user", "message": "Usuario válido" }
```

**Ejemplo: login incorrecto**

```json
{ "data": false, "message": "Usuario o Clave incorrectos" }
```

### Pacientes

CRUD de pacientes

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/pac/findall` | público | Listar los pacientes. Parámetro opcional: `activo` |
| `GET` | `/pac/findcode` | con sesión | Ver un paciente. Parámetros: `code`, `token`, `activo` (opcional) |
| `GET` | `/pac/findname` | público | Buscar pacientes por nombre (búsqueda parcial). Parámetros: `nombre`, `activo` (opcional) |
| `POST` | `/pac/addnew` | público | Crear un paciente. Body: `nombre`, `apellido`, `edad` |
| `PUT` | `/pac/update` | público | Editar un paciente activo. Body: `code` y los campos a cambiar |
| `DELETE` | `/pac/remove` | público | Dar de baja un paciente. Body: `code` |

**Ejemplo: crear paciente**

```json
POST /pac/addnew
{ "nombre": "Steve", "apellido": "Rogers", "edad": 41 }
```
```json
{
  "data": [ { "code": 30, "nombre": "Steve", "apellido": "Rogers", "edad": 41, "activo": true, "_id": "6b19e67ec0383ec3641b5220" } ],
  "message": "Paciente nuevo"
}
```

### Doctores

CRUD de doctores (médicos)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/doctor/findall` | público | Listar los doctores. Parámetro opcional: `activo` |
| `GET` | `/doctor/findcode` | con sesión | Ver un doctor. Parámetros: `code`, `token`, `activo` (opcional) |
| `GET` | `/doctor/findname` | público | Buscar doctores por nombre o apellido (sin distinguir mayúsculas). Parámetros: `nombre`, `activo` (opcional) |
| `POST` | `/doctor/addnew` | público | Crear un doctor. Body: `nombre`, `apellido`, `matricula` |
| `PUT` | `/doctor/update` | público | Editar un doctor. Body: `code`, `nombre`, `apellido`, `matricula` |
| `DELETE` | `/doctor/remove` | público | Dar de baja un doctor. Body: `code` |

**Validaciones:** `nombre` y `apellido` son obligatorios (`400`); `matricula` debe ser un entero positivo
(`400`) y no puede repetirse (`409`).

**Ejemplo: crear doctor**

```json
POST /doctor/addnew
{ "nombre": "Victor", "apellido": "Von Doom", "matricula": 103993 }
```
```json
{ "data": [ { "code": 12, "nombre": "Victor", "apellido": "Von Doom", "matricula": 103993, "activo": true } ], "message": "Médico nuevo" }
```

### Órganos

CRUD de órganos. Cada órgano indica qué estudios admite (tejido, sangre, tomografía 3D).

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/org/traertodos` | público | Listar los órganos y los costos y tiempos de cada estudio |
| `GET` | `/org/findCode` | público | Ver un órgano. Parámetro: `code` |
| `POST` | `/org/addnew` | público | Crear un órgano. Body: `nombre`, `orden`, `mtejido`, `msangre`, `tomo3d` |
| `PUT` | `/org/update` | público | Editar un órgano. Body: `code` y los campos a cambiar |
| `DELETE` | `/org/remove` | público | Dar de baja un órgano. Body: `code` |

**Validaciones:** `nombre` es obligatorio (`400`) y no puede repetirse, sin distinguir mayúsculas ni acentos (`409`).

**Ejemplo: listar órganos**

```
GET /org/traertodos
```
```json
{
  "lista": [
    { "_id": "66e8cd64259314d95515909f", "code": 1, "nombre": "Pulmón Derecho", "mtejido": true, "msangre": false, "tomo3d": true, "medica": true, "posx": 3, "posy": 6, "orden": 1, "activo": true }
  ],
  "valores": { "tejido_costo": 40, "sangre_costo": 70, "tomo3d_costo": 145, "tejido_tiempo": 40, "sangre_tiempo": 20, "tomo3d_tiempo": 10 }
}
```

Los `valores` salen de las variables de entorno del backend (ver `.env.example`).

### Medicación

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/medica/traertodos` | público | Listar los medicamentos (`code`, `nombre`) |

### Intervenciones

Alta de una intervención robótica y búsqueda con filtros

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/interv/addnew` | público | Registrar una intervención |
| `GET` | `/interv/traertodos` | público | Listar todas las intervenciones y los costos y tiempos de cada estudio |
| `GET` | `/interv/traeralgunos` | público | Buscar intervenciones con filtros (todos opcionales): `paciente`, `doctor`, `fecdes` (desde), `fechas` (hasta) |
| `GET` | `/interv/findcode` | público | Ver una intervención. Parámetro: `code` |

**Ejemplo: registrar intervención**

`ruta` es el recorrido del robot: la lista de órganos a visitar y qué estudios hacer en cada uno.

```json
POST /interv/addnew
{
  "paciente": 30,
  "doctor": 12,
  "fecint": "2026-12-05",
  "costo": 110,
  "tiempo": 60,
  "ruta": [
    { "organo": 6, "mtejido": true,  "msangre": true, "tomo3d": false, "medica": 0 },
    { "organo": 7, "mtejido": false, "msangre": true, "tomo3d": false, "medica": 0 }
  ]
}
```
```json
{ "data": {}, "message": "Datos de la intervención guardados" }
```

**Ejemplo: buscar intervenciones de un paciente en un rango de fechas**

```
GET /interv/traeralgunos?paciente=30&fecdes=2026-01-01&fechas=2026-12-31
```
```json
{ "data": [ { "_id": "...", "paciente": 30, "doctor": 12, "fecint": "2026-12-05T00:00:00.000Z", "costo": 110, "tiempo": 60, "ruta": [ ... ] } ] }
```

### Resultados

Resultado real de una intervención (fecha, tiempo y recorrido realizados)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/resu/addnew` | público | Guardar el resultado. Body: `intervencion` (id de la intervención), `fechareal`, `tiemporeal`, `ruta` |
| `GET` | `/resu/getid` | público | Ver el resultado de una intervención. Parámetro: `_id` (id de la intervención) |

**Ejemplo: resultado inexistente**

```json
{ "data": null, "message": "No hay resultados" }
```

## Modelos de datos

| Colección | Campos |
| --- | --- |
| `usuarios` | `user`, `password`, `profile`, `token` |
| `pacientes` | `code`, `nombre`, `apellido`, `edad`, `activo` |
| `doctores` | `code`, `nombre`, `apellido`, `matricula`, `activo` |
| `organos` | `code`, `nombre`, `mtejido`, `msangre`, `tomo3d`, `medica`, `orden`, `activo` |
| `medicamentos` | `code`, `nombre` |
| `intervenciones` | `paciente`, `doctor`, `fecint`, `costo`, `tiempo`, `ruta[]` |
| `resultados` | `intervencion`, `fechareal`, `tiemporeal`, `ruta[]` |
