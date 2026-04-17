import { Router } from 'express';
import { register, login, logout, getMe } from '../controllers/auth.controller.js';
import { authenticate }           from '../middlewares/auth.middleware.js';
import { validateRegister, validateLogin } from '../middlewares/validate.js';
import { authLimiter }            from '../middlewares/rateLimmiter.js';

const router = Router();

router.post('/register', authLimiter, validateRegister, register);
router.post('/login',    authLimiter, validateLogin,    login);
router.post('/logout',   logout);
router.get('/me',        authenticate,                  getMe);

export default router;
