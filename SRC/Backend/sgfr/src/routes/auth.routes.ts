import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Dar de alta un nuevo usuario de tipo chofer (solo coordinador)
 *     tags:
 *       - Autenticación
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userName
 *               - password
 *             properties:
 *               userName:
 *                 type: string
 *                 example: nuevo_chofer
 *               password:
 *                 type: string
 *                 example: clave_secreta_123
 *               driverId:
 *                 type: string
 *                 description: ID opcional de un chofer existente sin cuenta para vincularle el nuevo usuario
 *                 example: 671ff8890123456789abcde0
 *               driverProfile:
 *                 type: object
 *                 description: Datos opcionales para crear el perfil de chofer junto con su usuario
 *                 properties:
 *                   name:
 *                     type: string
 *                     example: Martín
 *                   lastName:
 *                     type: string
 *                     example: Pereyra
 *                   idCard:
 *                     type: number
 *                     example: 39111222
 *                   licenseType:
 *                     type: string
 *                     description: ID de MongoDB del tipo de licencia
 *                     example: 671ff8890123456789abcdef
 *     responses:
 *       201:
 *         description: Usuario chofer dado de alta exitosamente.
 *       400:
 *         description: Datos requeridos faltantes o inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: Requiere rol coordinador o intento de crear otro rol.
 *       409:
 *         description: El nombre de usuario o DNI de chofer ya existe.
 */
router.post('/register', authenticate, authorize('coordinador'), (req, res, next) =>
  authController.register(req, res, next)
);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión y obtener token JWT
 *     tags:
 *       - Autenticación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userName
 *               - password
 *             properties:
 *               userName:
 *                 type: string
 *                 example: coordinador_prueba
 *               password:
 *                 type: string
 *                 example: coordinador_prueba_123
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso. Retorna datos del usuario y token JWT.
 *       400:
 *         description: Falta usuario o contraseña.
 *       401:
 *         description: Credenciales inválidas.
 */
router.post('/login', (req, res, next) => authController.login(req, res, next));

/**
 * @openapi
 * /api/auth/profile:
 *   get:
 *     summary: Obtener el perfil del usuario autenticado
 *     tags:
 *       - Autenticación
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario obtenido con éxito.
 *       401:
 *         description: Token no provisto o inválido.
 *       404:
 *         description: Usuario no encontrado.
 */
router.get('/profile', authenticate, (req, res, next) => authController.getProfile(req, res, next));

export default router;
