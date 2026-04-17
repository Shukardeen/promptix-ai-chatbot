import { Router } from 'express';
import {
  createSession,
  getSessions,
  deleteSession,
  renameSession,
} from '../controllers/session.controller.js';
import { authenticate }    from '../middlewares/auth.middleware.js';
import { validateSession } from '../middlewares/validate.js';
import { apiLimiter }      from '../middlewares/rateLimmiter.js';

const router = Router();

router.use(authenticate);  // all session routes require auth

router.post('/',             apiLimiter, validateSession, createSession);
router.get('/',              apiLimiter,                  getSessions);
router.delete('/:sessionId', apiLimiter,                  deleteSession);
router.patch('/:sessionId', apiLimiter,                  renameSession);

export default router;