// middleware/autenticate.ts - AFEGEIX TIPUS
import fastifyPlugin from 'fastify-plugin';
import { FastifyRequest, FastifyReply } from 'fastify';
import User from "../models/player.js";
import { ResponseHandler } from "../services/responseHandler.js";
import { getEmailFromToken } from "../services/auth.js";

const playerModel = new User(null);

async function authenticate(request: FastifyRequest, reply: FastifyReply) {
    try {
        // 1. Obtenir token de l'header
        const authHeader = request.headers.authorization;
        const token = authHeader?.replace('Bearer ', '');
        
        if (!token) {
            return ResponseHandler.sendUnauthorized(reply, 'Token no proporcionat');
        }
        
        // 2. Verificar token amb el teu servei
        const result = await getEmailFromToken(token, request);
        
        if (!result.success) {
            return ResponseHandler.sendUnauthorized(reply, result.error);
        }
        
        // ⭐ CORREGEIX: Verifica que email no sigui undefined ⭐
        if (!result.email) {
            return ResponseHandler.sendUnauthorized(reply, 'Email no trobat en el token');
        }
        
        // 3. Obtenir l'usuari de la base de dades
        const player = await playerModel.getByEmail(result.email);
        
        if (!player) {
            return ResponseHandler.sendUnauthorized(reply, 'Usuari no trobat');
        }
        
        const playerData = player.dataValues;
        
        // 4. Afegir l'usuari a la request
        request.user = {
            id: playerData.id,
            email: playerData.email,
            alias: playerData.alias,
            status: playerData.status,
            image_path: playerData.image_path
        };
        
    } catch (error: any) {
        console.error('Error en middleware auth:', error);
        return ResponseHandler.sendInternalError(reply, error);
    }
}

// ⭐ DECLARA EL DECORATOR ⭐
declare module 'fastify' {
    interface FastifyInstance {
        authenticate: typeof authenticate;
    }
}

export default fastifyPlugin(async (fastify) => {
    fastify.decorate('authenticate', authenticate);
});