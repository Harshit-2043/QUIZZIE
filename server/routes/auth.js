import express from 'express';
import { 
  registerController, 
  loginController, 
  refreshTokenController,
  logoutController,
  getCurrentUserController 
} from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.post('/refresh-token', refreshTokenController);
router.post('/logout', logoutController);
router.get('/me', authMiddleware, getCurrentUserController);

export default router;
