// src/middleware/auth.ts
// Middleware de autenticación y niveles de acceso.
// Se ejecuta ANTES de los controllers: si el pedido no tiene permiso, lo corta y responde el error.

import usuarios from '../db/usuarios';

// Busca el token en el header "Authorization: Bearer <token>".
// También lo acepta como parámetro "token" (en la URL o en el body), como lo enviaba el frontend antes.
function obtenerToken(req): string {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
        return header.slice(7).trim();
    }
    return String(req.query?.token || req.body?.token || '');
}

// verificar()            -> cualquier usuario con sesión iniciada
// verificar('admin')     -> solo usuarios con perfil "admin"
// verificar('user')      -> solo usuarios con perfil "user"
export function verificar(...perfiles: string[]) {
    return async (req, res, next) => {
        try {
            const token = obtenerToken(req);
            if (!token) {
                return res.status(401).json({ data: [], message: 'Debe iniciar sesión' });
            }

            const usuario = await usuarios.findOne({ token: token });
            if (!usuario) {
                return res.status(401).json({ data: [], message: 'La sesión no es válida. Inicie sesión nuevamente' });
            }

            if (perfiles.length > 0 && !perfiles.includes(usuario.profile)) {
                return res.status(403).json({ data: [], message: 'No tiene permiso para realizar esta acción' });
            }

            // El controller puede saber quién hizo el pedido con res.locals.usuario
            res.locals.usuario = usuario;
            next();
        } catch (error) {
            console.error(error);
            res.status(500).json({ data: [], message: 'Error al verificar la sesión' });
        }
    };
}

// Protege un recurso completo:
// - leer (GET): cualquier usuario con sesión
// - crear, editar y borrar (POST, PUT, DELETE): solo los perfiles indicados
export function proteger(...perfilesQuePuedenModificar: string[]) {
    const leer = verificar();
    const modificar = verificar(...perfilesQuePuedenModificar);
    return (req, res, next) => (req.method === 'GET' ? leer : modificar)(req, res, next);
}
