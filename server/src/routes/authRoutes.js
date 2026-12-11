import { Router } from 'express';
import { getProfile, login, register, toggleFavorite } from '../controllers/authController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyJWT, getProfile);
router.put('/favorites', verifyJWT, toggleFavorite);

export default router;
