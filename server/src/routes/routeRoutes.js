import { Router } from 'express';
import { getWalkingRoute } from '../controllers/routeController.js';

const router = Router();

router.get('/', getWalkingRoute);

export default router;
