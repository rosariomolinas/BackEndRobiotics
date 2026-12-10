# Robiotics: Backend

API REST del sistema Robiotics. Gestiona pacientes, doctores, órganos, intervenciones, resultados y usuarios.

- **Tecnologías:** Node.js, Express, TypeScript, MongoDB (Mongoose)
- **Frontend del proyecto:** [FrontEndRobiotics](https://github.com/rosariomolinas/FrontEndRobiotics)
- **Versión publicada:** https://backendrobiotics.onrender.com

> El backend no tiene pantallas propias. Responde datos en formato JSON a las
> rutas que empiezan con `/robiotics`. Si abrís la dirección raíz (`/`), vas a
> ver `Cannot GET /`, y es normal.

---

## Requisitos

| Herramienta | Versión | Descarga |
|---|---|---|
| Node.js (incluye npm) | 18 o superior | https://nodejs.org (versión LTS) |
| Git | cualquiera | https://git-scm.com |
| Base de datos MongoDB Atlas | — | https://www.mongodb.com/atlas |

Para verificar la instalación, abrí una terminal y ejecutá:

```bash
node -v
npm -v
```

Los dos comandos tienen que mostrar un número de versión.

---

## Instalación

### 1. Descargar el proyecto

```bash
git clone https://github.com/rosariomolinas/BackEndRobiotics.git
cd BackEndRobiotics
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Copiá el archivo de ejemplo `.env.example` con el nombre `.env`:

- **Windows (cmd):** `copy .env.example .env`
- **Linux / macOS:** `cp .env.example .env`

Después abrí `.env` con cualquier editor y completá los valores:

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto donde corre el backend | `8080` |
| `db_user` | Usuario de la base de datos MongoDB Atlas | `miusuario` |
| `db_password` | Contraseña de ese usuario | `miclave` |
| `mongo_url` | Dirección del cluster y nombre de la base (sin `mongodb+srv://`) | `cluster0.xxxxx.mongodb.net/Ejemplo` |
| `SESSION_SECRET` | Texto secreto cualquiera para firmar las sesiones | `una-frase-larga-secreta` |
| `FRONTEND_URL` | Dirección del frontend (para permitir el acceso por CORS) | `http://localhost:3000` |
| `tejido_costo` | Costo del análisis de tejido | `40` |
| `sangre_costo` | Costo del análisis de sangre | `70` |
| `tomo3d_costo` | Costo de la tomografía 3D | `145` |
| `tejido_tiempo` | Tiempo del análisis de tejido | `40` |
| `sangre_tiempo` | Tiempo del análisis de sangre | `20` |
| `tomo3d_tiempo` | Tiempo de la tomografía 3D | `10` |

> **Base de datos:**  el proyecto utiliza MongoDB Atlas. Las credenciales de la base de datos del equipo no están incluidas en el repositorio. Para utilizarlas, solicitarlas al equipo de desarrollo. También se puede configurar un cluster propio.
En caso de utilizar una base de datos propia, hay que ingresar a Network Access en MongoDB Atlas y habilitar la dirección IP desde la que se realizará la conexión.
Importante: no subir el archivo .env a GitHub. Está incluido en .gitignore para evitar que se publiquen las credenciales y otros datos de configuración.

---

## Ejecución

### Modo desarrollo

El servidor se reinicia automáticamente cuando se guardan cambios en el código.:

```bash
npm run dev
```

### Modo producción

Compilar TypeScript a JavaScript (carpeta `dist/`) y ejecutar la versión compilada:

```bash
npm run build
npm start
```

### Cómo saber si funciona

Al iniciar el backend, la terminal debe mostrar mensajes similares a los siguientes:

```
App now running on port 8080
Database is connected
Conectado a la base
```

Para comprobar que la API responde, abrir en el navegador:

```
http://localhost:8080/robiotics/org/traertodos
```

La respuesta debe mostrar la lista de órganos en formato JSON.

Para utilizar el sistema completo, dejar el backend en ejecución y seguir las
instrucciones del [frontend](https://github.com/rosariomolinas/FrontEndRobiotics).

---

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias del proyecto |
| `npm run dev` | Inicia el servidor en modo desarrollo, utilizando nodemon y ts-node. |
| `npm run build` | Compila TypeScript a JavaScript en la carpeta `dist/` |
| `npm start` | Ejecuta la versión compilada (`dist/index.js`) |
| `npm test` | Ejecuta los tests (Jest) |

---

## Tests

```bash
npm test
```

Ejecuta los tests de `src/tests` con Jest y Supertest:

| Archivo | Qué prueba |
|---|---|
| `validar.test.ts` | Login de usuarios (válidos e inválidos) |
| `integra.test.ts` | Creación de un paciente (`user`), un doctor (`admin`) y una intervención; rechazo sin token (401) y por perfil (403) |

> Los tests usan la base configurada en `.env` y agregan registros de prueba
> (paciente "Steve Rogers" y doctor "Victor Von Doom").
> Inician sesión con los usuarios de prueba `luke` (perfil `user`) y `admin` (perfil `admin`), y se
> ejecutan de a uno (`--runInBand`) porque cada login reemplaza el token anterior del usuario.

---

## Rutas principales de la API

La documentación completa de la API, con parámetros y ejemplos de uso, se encuentra en: [API.md](API.md)

Todas las rutas empiezan con `/robiotics`:

| Ruta | Recurso |
|---|---|
| `/robiotics/usuarios` | Usuarios y login |
| `/robiotics/pac` | Pacientes |
| `/robiotics/doctor` | Doctores |
| `/robiotics/org` | Órganos |
| `/robiotics/medica` | Medicación |
| `/robiotics/interv` | Intervenciones |
| `/robiotics/resu` | Resultados |

---

## Problemas frecuentes

| Problema | Solución |
|---|---|
| `Error connecting to the database` | Verificar `db_user`, `db_password` y `mongo_url` en `.env`. También comprobar que la dirección IP esté habilitada en  Atlas (**Network Access**). |
| `EADDRINUSE: address already in use` | El puerto configurado ya está ocupado. Cerrar el otro proceso o cambiar el valor de `PORT` en `.env`.|
| `Cannot use import statement outside a module` al ejecutar `npm start` | Ejecutar primero `npm run build` antes de `npm start` |
| El frontend muestra un error de CORS | `FRONTEND_URL` tiene que coincidir exactamente con la dirección del frontend, sin `/` al final |

---

## Estructura del proyecto

```
BackEndRobiotics
├── index.ts            Punto de entrada: conecta la base y levanta el servidor
├── app.ts              Configuración de Express (CORS, sesión, rutas)
├── src
│   ├── controllers     Lógica de cada recurso
│   ├── db              Conexión a MongoDB y modelos de Mongoose
│   ├── routes          Definición de las rutas de la API
│   └── tests           Tests (Jest + Supertest)
├── public              Archivos estáticos
├── .env.example        Ejemplo de variables de entorno
├── package.json        Dependencias y scripts
└── tsconfig.json       Configuración de TypeScript
```
