import { Router } from 'express';
import { vehicleMaintenanceController } from '../controllers/vehicleMaintenance.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// Todas las rutas de mantenimientos y gastos requieren autenticación
router.use(authenticate);

/**
 * @openapi
 * /api/maintenances:
 *   get:
 *     summary: Listar mantenimientos y gastos de vehículos con paginación, filtros y resumen de monto total
 *     tags:
 *       - Mantenimientos y Gastos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Cantidad de registros por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por patente del vehículo, tipo o descripción
 *       - in: query
 *         name: vehicle
 *         schema:
 *           type: string
 *         description: ID de MongoDB del vehículo
 *       - in: query
 *         name: vehicleMaintenanceType
 *         schema:
 *           type: string
 *           enum: [Combustible, Service, Reparaciones, Aceite y filtro, Correa, Gomeria, Alineación y Balanceo, Otros]
 *         description: Filtrar por categoría de mantenimiento o gasto
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha inicial (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha final (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Listado paginado de mantenimientos y gastos con monto total acumulado.
 *       401:
 *         description: No autenticado.
 */
router.get('/', (req, res, next) => vehicleMaintenanceController.getAll(req, res, next));

/**
 * @openapi
 * /api/maintenances/{id}:
 *   get:
 *     summary: Obtener el detalle de un mantenimiento o gasto por ID
 *     tags:
 *       - Mantenimientos y Gastos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de MongoDB del registro
 *     responses:
 *       200:
 *         description: Detalle del registro con vehículo populado.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       404:
 *         description: Registro no encontrado.
 */
router.get('/:id', (req, res, next) => vehicleMaintenanceController.getById(req, res, next));

/**
 * @openapi
 * /api/maintenances:
 *   post:
 *     summary: Registrar un nuevo mantenimiento o gasto asociado a un vehículo (solo coordinador)
 *     tags:
 *       - Mantenimientos y Gastos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - vehicle
 *               - vehicleMaintenanceType
 *               - price
 *             properties:
 *               vehicle:
 *                 type: string
 *                 description: ID de MongoDB del vehículo
 *                 example: 671ff8890123456789abcdef
 *               vehicleMaintenanceType:
 *                 type: string
 *                 enum: [Combustible, Service, Reparaciones, Aceite y filtro, Correa, Gomeria, Alineación y Balanceo, Otros]
 *                 example: Combustible
 *               price:
 *                 type: number
 *                 example: 58000
 *               date:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-09T12:00:00.000Z"
 *               description:
 *                 type: string
 *                 example: Carga completa de diésel premium - YPF Ruta 9
 *               setVehicleInMaintenance:
 *                 type: boolean
 *                 description: Si es true, cambia el estado del vehículo a "En mantenimiento"
 *                 example: false
 *     responses:
 *       201:
 *         description: Mantenimiento o gasto creado exitosamente.
 *       400:
 *         description: Datos requeridos faltantes o inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: Requiere rol coordinador.
 *       404:
 *         description: Vehículo no encontrado.
 */
router.post('/', authorize('coordinador'), (req, res, next) =>
  vehicleMaintenanceController.create(req, res, next)
);

/**
 * @openapi
 * /api/maintenances/{id}:
 *   put:
 *     summary: Modificar un registro de mantenimiento o gasto (solo coordinador)
 *     tags:
 *       - Mantenimientos y Gastos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del registro
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               vehicle:
 *                 type: string
 *               vehicleMaintenanceType:
 *                 type: string
 *                 enum: [Combustible, Service, Reparaciones, Aceite y filtro, Correa, Gomeria, Alineación y Balanceo, Otros]
 *               price:
 *                 type: number
 *               date:
 *                 type: string
 *                 format: date-time
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Registro actualizado exitosamente.
 *       400:
 *         description: Datos o ID inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: Requiere rol coordinador.
 *       404:
 *         description: Registro o vehículo no encontrado.
 */
router.put('/:id', authorize('coordinador'), (req, res, next) =>
  vehicleMaintenanceController.update(req, res, next)
);

/**
 * @openapi
 * /api/maintenances/{id}:
 *   delete:
 *     summary: Eliminar un registro de mantenimiento o gasto (solo coordinador)
 *     tags:
 *       - Mantenimientos y Gastos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del registro a eliminar
 *     responses:
 *       200:
 *         description: Registro eliminado con éxito.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: Requiere rol coordinador.
 *       404:
 *         description: Registro no encontrado.
 */
router.delete('/:id', authorize('coordinador'), (req, res, next) =>
  vehicleMaintenanceController.delete(req, res, next)
);

export default router;
