import fastify, { FastifyPluginAsync } from 'fastify';
import userController from '../controllers/user.js';

const userRouter: FastifyPluginAsync = async(fastify, options) => {
    console.log('🎯 USER ROUTER - Setting up routes...');
    fastify.post('/register', userController.register);
    fastify.post('/verify-register', userController.chekTokenRegister);
    fastify.post('/login', userController.login);
    fastify.post('/verify-login', userController.chekTokenLogin);

    fastify.get('/profile/:alias', { preHandler: fastify.authenticate }, userController.getProfile);

    // fastify.get('/profile/:alias', { preHandler: authenticate }, userController.getProfile);
    // fastify.put('/profile', { preHandler: authenticate }, userController.updateProfile);
    // fastify.post('/avatar', { preHandler: authenticate }, userController.uploadAvatar);
    // fastify.get('/status/:alias', { preHandler: authenticate }, userController.getOnlineStatus);
};

export default userRouter;