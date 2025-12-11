import { FastifyRequest, FastifyReply } from "fastify";
import User, { Player }  from "../models/player.js"; // Importa la CLASSE
import UnverifiedPlayerClass, { Unverified } from "../models/unverified_player.js";
import { checkUserExistence, getUserExistenceError } from "./userExistance.js";
import { RegisterInput, registerSchema } from "./userValidation.js";
import { getEmailFromToken } from "../services/auth.js";
import { ResponseHandler } from "../services/responseHandler.js";
import { MagicLinkService } from "../services/magicLink.js";
import { emailService } from "../services/emailService.js";

const unverifiedModel = new UnverifiedPlayerClass(null);
const playerModel = new User(null);

const userController = {
    register: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Validate input data
            const userData = await registerSchema.validate(request.body as any, {
                abortEarly: false,
                stripUnknown: true // Elimina campos no definidos en el schema
            }) as RegisterInput;//correu no es valid pq ningu te aquest correu

            // Validate input data
            const existence = await checkUserExistence(userData.alias, userData.email);
            const existenceError = getUserExistenceError(existence);

            if (existenceError) {
                return ResponseHandler.sendConflict(reply, existenceError);
            }

            // Create unverified user and generate magic link
            await unverifiedModel.addUnverifiedPlayer({ ...userData });
            const magicLink = await MagicLinkService.generateMagicLink(userData.email, reply, true);

            console.log('📧 Email register send to:', userData.email);
            const success = await emailService.sendMagicLink(userData.email, magicLink, true);
            
            if (success) {
                console.log('✅ Test email sent successfully');
                return ResponseHandler.sendSuccess(reply, userData.email, 'Email sent successfully 2')
            } else {
                console.log('❌ Failed to send test email');
                return ResponseHandler.sendInternalError(reply, 'Failed to send email');
            }
        } catch (error: any) {
            if (error.name === 'ValidationError') {
                ResponseHandler.sendValidationError(reply, error);
            } else {
                ResponseHandler.sendInternalError(reply, error);
            }
        }
    },
    chekTokenRegister: async(request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { token } = request.body as { token: string };

            // Verify token and get email
            const result = await getEmailFromToken(token, request);
            if (!result.success) {
                return ResponseHandler.sendUnauthorized(reply, result.error);
            }
            
            const email = result.email!;
            
            // Get unverified player data
            const playerUnverData = await unverifiedModel.getByEmail(email);
            if (!playerUnverData) {
                return ResponseHandler.sendNotFound(reply, 'Player data');
            }
        
            // Migrate to verified players
            await playerModel.addPlayer({ 
                alias: playerUnverData.dataValues.alias,
                email: playerUnverData.dataValues.email,
                image_path: playerUnverData.dataValues.image_path,
            });

            // Cleanup and update status
            await unverifiedModel.deleteUnverifiedPlayer(email);
            await playerModel.changeStatus(email, 1);
            
            // Get final player data
            const finalPlayer = await playerModel.getByEmail(email);

             return ResponseHandler.sendSuccess(reply, finalPlayer, 'Registration completed successfully');
        } catch (error: any) {
            return ResponseHandler.sendInternalError(reply, error);
        }
    },
    login: async(request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { email } = request.body as { email: string };

            // Check if user exists
            const player = await playerModel.getByEmail(email);
            if (!player) {
                return ResponseHandler.sendNotFound(reply, `User with email ${email}`);
            }
            
            // El email siempre debería coincidir si lo buscaste por email
            if (player.dataValues.email === email)
            {
                // Generate magic link for login
                const magicLink = await MagicLinkService.generateMagicLink(email, reply, false);
                
                console.log('📧 Email login send to:', player.dataValues.email);
                const success = await emailService.sendMagicLink(player.dataValues.email, magicLink, true);
                
                if (success) {
                    console.log('✅ Test email sent successfully');
                    return ResponseHandler.sendSuccess(reply, player.dataValues.email, 'Email sent successfully 2')
                } else {
                    console.log('❌ Failed to send test email');
                    return ResponseHandler.sendInternalError(reply, 'Failed to send email');
                }
            } else {
                return ResponseHandler.sendNotFound(reply, email);
            }
        } catch (error: any){
            return ResponseHandler.sendInternalError(reply, error);
        }
    },
    chekTokenLogin: async(request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { token } = request.body as { token: string };
            
            // Verify token
            const result = await getEmailFromToken(token, request);
            if (!result.success) {
                return ResponseHandler.sendUnauthorized(reply, result.error);
            }
            
            const email = result.email!;
            
            // Get player data and update status
            const playerData = await playerModel.getByEmail(email);
            const success = await playerModel.changeStatus(email, 1);
            if (success)
                return ResponseHandler.sendSuccess(reply, playerData?.dataValues, 'Login successful'); 
            else 
                return ResponseHandler.sendConflict(reply, `Interrnal error adding Tournament Name`);
        } catch (error: any) {
            return ResponseHandler.sendInternalError(reply, error);
        }
    },
    
    // OBTENIR PERFIL (públic o propi)
    getProfile: async(request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { alias } = request.params as { alias: string };
            const currentUser = (request as any).user;
            
            const player = await playerModel.getByAlias(alias);
            
            if (!player) {
                return ResponseHandler.sendNotFound(reply, 'Usuari');
            }
            
            const playerData = player.dataValues;
 
            interface ProfileData {
                alias: string;
                status: string;
                memberSince: Date;
                email?: string;
                isOwnProfile?: boolean;
            }
            
            const profileData: ProfileData = {
                alias: playerData.alias,
                status: playerData.status === 1 ? 'online' : 'offline',
                memberSince: playerData.creation_date
            };
            
            // Si és el propi perfil, afegir info extra
            if (currentUser && currentUser.alias === alias) {
                profileData.email = playerData.email;
                profileData.isOwnProfile = true;
            }
            
            return ResponseHandler.sendSuccess(reply, profileData, 'Perfil obtingut');
            
        } catch (error: any) {
            console.error('Error obtenint perfil:', error);
            return ResponseHandler.sendInternalError(reply, error);
        }
    },
};

export default userController;