import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

/**
 * @openapi
 * /api/dashboard/metrics:
 *   get:
 *     summary: Obtener métricas consolidadas del panel de administración (solo coordinador)
 *     tags:
 *       - Dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Métricas de entregas completadas, fallidas, disponibilidad de flota, vehículos en mantenimiento y operación diaria.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: Requiere rol coordinador.
 */
router.get('/metrics', authorize('coordinador'), (req, res, next) =>
  dashboardController.getMetrics(req, res, next)
);

export default router;
