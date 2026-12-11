import { Router } from 'express';
import { getLocationById, getLocations, getPopular } from '../controllers/locationController.js';

const router = Router();

router.get('/', getLocations);
router.get('/popular', getPopular);
router.get('/:id', getLocationById);

export default router;
