import { Router } from 'express';
import { getMessages } from '../controllers/message.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { apiLimiter }   from '../middlewares/rateLimmiter.js';

const router = Router();

router.use(authenticate);

router.get('/:sessionId', apiLimiter, getMessages);

export default router;