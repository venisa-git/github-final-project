import { Router } from 'express';
import {
  createLocation,
  deleteLocation,
  getGraphData,
  updateLocation,
  upsertGraphEdge,
  upsertGraphNode
} from '../controllers/adminController.js';
import { requireRole, verifyJWT } from '../middleware/authMiddleware.js';

const router = Router();

router.use(verifyJWT, requireRole('admin'));

router.post('/locations', createLocation);
router.put('/locations/:id', updateLocation);
router.delete('/locations/:id', deleteLocation);
router.get('/graph', getGraphData);
router.post('/graph/nodes', upsertGraphNode);
router.post('/graph/edges', upsertGraphEdge);

export default router;
