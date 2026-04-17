import { Router } from 'express';
import { getModes, sendMessage } from '../controllers/chat.controller.js';
import { authenticate }         from '../middlewares/auth.middleware.js';
import { validateMessage }      from '../middlewares/validate.js';
import { chatLimiter, apiLimiter } from '../middlewares/rateLimmiter.js';

const router = Router();

router.get('/modes',  apiLimiter,  getModes);
router.post('/send',  authenticate, chatLimiter, validateMessage, sendMessage);

export default router;