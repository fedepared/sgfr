import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { UserModel } from '../data/user';
import { RoleModel } from '../data/role';
import { DriverModel } from '../data/driver';
import { LicenseTypeModel } from '../data/licenseType';
import { AppError } from '../utils/AppError';
import { config } from '../config';

export interface RegisterDriverProfileDTO {
  name: string;
  lastName: string;
  idCard: number;
  licenseType: string;
}

export interface RegisterDTO {
  userName?: string;
  password?: string;
  roleName?: string;
  driverId?: string;
  driverProfile?: RegisterDriverProfileDTO;
}

export interface LoginDTO {
  userName?: string;
  password?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    userName: string;
    role: string;
  };
  token: string;
}

export class AuthService {
  async register(data: RegisterDTO): Promise<AuthResponse> {
    const { userName, password, roleName = 'chofer', driverId, driverProfile } = data;

    if (!userName || !userName.trim()) {
      throw new AppError('El nombre de usuario es obligatorio.', 400);
    }

    const cleanUserName = userName.trim();
    if (cleanUserName.length < 3) {
      throw new AppError('El nombre de usuario debe tener al menos 3 caracteres.', 400);
    }

    if (!password || password.trim().length < 6) {
      throw new AppError('La contraseña es obligatoria y debe tener al menos 6 caracteres.', 400);
    }

    const normalizedRole = roleName.trim().toLowerCase();
    if (normalizedRole !== 'chofer') {
      throw new AppError('Solo se permite dar de alta usuarios de tipo chofer.', 403);
    }

    const existingUser = await UserModel.findOne({ userName: cleanUserName });
    if (existingUser) {
      throw new AppError('El nombre de usuario ya se encuentra registrado.', 409);
    }

    const role = await RoleModel.findOne({ roleName: 'chofer' });
    if (!role) {
      throw new AppError('El rol "chofer" no existe en el sistema.', 400);
    }

    let existingUnlinkedDriverId: mongoose.Types.ObjectId | null = null;
    let sanitizedDriverProfile: {
      name: string;
      lastName: string;
      idCard: number;
      licenseType: string;
    } | null = null;

    if (driverId) {
      if (!mongoose.isValidObjectId(driverId)) {
        throw new AppError('Identificador de chofer inválido.', 400);
      }
      const targetDriver = await DriverModel.findById(driverId);
      if (!targetDriver) {
        throw new AppError('El chofer seleccionado no existe.', 404);
      }
      if (targetDriver.user) {
        throw new AppError('El chofer seleccionado ya posee un usuario vinculado.', 409);
      }
      existingUnlinkedDriverId = targetDriver._id as mongoose.Types.ObjectId;
    } else if (driverProfile) {
      const { name, lastName, idCard, licenseType } = driverProfile;

      if (!name || !name.trim()) {
        throw new AppError('El nombre del chofer es obligatorio.', 400);
      }
      if (!lastName || !lastName.trim()) {
        throw new AppError('El apellido del chofer es obligatorio.', 400);
      }
      const numericIdCard = Number(idCard);
      if (!idCard || isNaN(numericIdCard) || numericIdCard <= 0) {
        throw new AppError('El DNI del chofer debe ser un número válido.', 400);
      }
      if (!licenseType || !mongoose.isValidObjectId(licenseType)) {
        throw new AppError('Debe seleccionar un tipo de licencia válido.', 400);
      }

      const licenseDoc = await LicenseTypeModel.findById(licenseType);
      if (!licenseDoc) {
        throw new AppError('El tipo de licencia seleccionado no existe.', 404);
      }

      const existingDriver = await DriverModel.findOne({ idCard: numericIdCard });
      if (existingDriver) {
        if (existingDriver.user) {
          throw new AppError(
            `Ya existe un chofer con cuenta activa registrado con el DNI ${numericIdCard}.`,
            409
          );
        }
        existingUnlinkedDriverId = existingDriver._id as mongoose.Types.ObjectId;
      }

      sanitizedDriverProfile = {
        name: name.trim(),
        lastName: lastName.trim(),
        idCard: numericIdCard,
        licenseType,
      };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await UserModel.create({
      userName: cleanUserName,
      passwordHash,
      roleType: role._id,
    });

    if (driverId && existingUnlinkedDriverId) {
      await DriverModel.findByIdAndUpdate(existingUnlinkedDriverId, {
        $set: { user: newUser._id },
      });
    } else if (sanitizedDriverProfile) {
      if (existingUnlinkedDriverId) {
        await DriverModel.findByIdAndUpdate(existingUnlinkedDriverId, {
          $set: {
            name: sanitizedDriverProfile.name,
            lastName: sanitizedDriverProfile.lastName,
            licenseType: sanitizedDriverProfile.licenseType,
            user: newUser._id,
          },
        });
      } else {
        await DriverModel.create({
          ...sanitizedDriverProfile,
          user: newUser._id,
        });
      }
    }

    const token = jwt.sign(
      {
        id: newUser._id.toString(),
        userName: newUser.userName,
        role: role.roleName,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn as any }
    );

    return {
      user: {
        id: newUser._id.toString(),
        userName: newUser.userName,
        role: role.roleName,
      },
      token,
    };
  }

  async login(data: LoginDTO): Promise<AuthResponse> {
    const { userName, password } = data;

    if (!userName || !userName.trim() || !password) {
      throw new AppError('Debe ingresar nombre de usuario y contraseña.', 400);
    }

    const user = await UserModel.findOne({ userName: userName.trim() }).populate('roleType');
    if (!user) {
      throw new AppError('Credenciales inválidas.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Credenciales inválidas.', 401);
    }

    const roleName = (user.roleType as any)?.roleName || 'chofer';

    const token = jwt.sign(
      {
        id: user._id.toString(),
        userName: user.userName,
        role: roleName,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn as any }
    );

    return {
      user: {
        id: user._id.toString(),
        userName: user.userName,
        role: roleName,
      },
      token,
    };
  }

  async getProfile(userId: string) {
    if (!userId) {
      throw new AppError('Identificador de usuario inválido.', 400);
    }

    const user = await UserModel.findById(userId).populate('roleType', 'roleName');
    if (!user) {
      throw new AppError('Usuario no encontrado.', 404);
    }

    return {
      id: user._id.toString(),
      userName: user.userName,
      role: (user.roleType as any)?.roleName || null,
      createdAt: (user as any).createdAt,
      updatedAt: (user as any).updatedAt,
    };
  }
}

export const authService = new AuthService();
