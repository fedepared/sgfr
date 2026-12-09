import type { Customer, CustomerAddress, Driver, LicenseType, Vehicle } from '../interfaces';

export const formatAddress = (address: CustomerAddress, includeZip = false): string => {
  const floor = address.floor ? `, Piso ${address.floor}` : '';
  const dept = address.dept ? ` Depto ${address.dept}` : '';
  const zip = includeZip && address.zipCode ? ` (CP: ${address.zipCode})` : '';
  return `${address.street}${floor}${dept}${zip}`;
};

export const formatDate = (date?: string): string => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateTime = (date?: string): string => {
  if (!date) return '-';
  return new Date(date).toLocaleString();
};

export const toDateInputValue = (date?: string | Date): string => {
  const parsed = date ? new Date(date) : new Date();
  if (isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const dateInputToIso = (dateStr: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return new Date(dateStr).toISOString();
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day, 12, 0, 0).toISOString();
};

export const isSameLocalDay = (date?: string, reference: Date = new Date()): boolean => {
  if (!date) return false;
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return false;
  return (
    parsed.getFullYear() === reference.getFullYear() &&
    parsed.getMonth() === reference.getMonth() &&
    parsed.getDate() === reference.getDate()
  );
};

export const getErrorMessage = (err: unknown, fallback: string): string => {
  return err instanceof Error ? err.message : fallback;
};

export const formatLicenseLabel = (license: LicenseType | string): string => {
  if (typeof license === 'string') return license;
  return `${license.licenseTypeLetter}${license.licenseTypeNumber} - ${license.description}`;
};

export const formatCustomerName = (customer: Customer | string | undefined): string => {
  if (!customer) return 'Cliente no disponible';
  if (typeof customer === 'string') return customer;
  return `${customer.lastName}, ${customer.name}`;
};

export const formatDriverName = (driver: Driver | string | undefined): string => {
  if (!driver) return 'Chofer no disponible';
  if (typeof driver === 'string') return driver;
  return `${driver.lastName}, ${driver.name}`;
};

export const formatVehicleLabel = (vehicle: Vehicle | string | undefined): string => {
  if (!vehicle) return 'Vehículo no disponible';
  if (typeof vehicle === 'string') return vehicle;
  return `${vehicle.licensePlate} (${vehicle.vehicleType})`;
};

export const formatCurrency = (amount?: number): string => {
  if (amount === undefined || amount === null || isNaN(amount)) return '$ 0';
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 2,
  }).format(amount);
};
