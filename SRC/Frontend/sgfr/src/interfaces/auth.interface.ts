import type { UserRole } from '../constants/roles.constant';

export interface User {
  id: string;
  userName: string;
  role: UserRole | string;
}

export interface LoginCredentials {
  userName: string;
  password: string;
}

export interface RegisterDriverProfilePayload {
  name: string;
  lastName: string;
  idCard: number;
  licenseType: string;
}

export interface RegisterDriverUserPayload {
  userName: string;
  password: string;
  roleName?: 'chofer';
  driverId?: string;
  driverProfile?: RegisterDriverProfilePayload;
}

export interface AuthResponse {
  user: User;
  token: string;
}
