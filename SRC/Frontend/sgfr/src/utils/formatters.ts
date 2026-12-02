import type { Customer, CustomerAddress, LicenseType } from '../interfaces';

export const formatAddress = (address: CustomerAddress, includeZip = false): string => {
  const floor = address.floor ? `, Piso ${address.floor}` : '';
  const dept = address.dept ? ` Depto ${address.dept}` : '';
  const zip = includeZip && address.zipCode ? ` (CP: ${address.zipCode})` : '';
  return `${address.street}${floor}${dept}${zip}`;
};

export const formatDateTime = (date?: string): string => {
  if (!date) return '-';
  return new Date(date).toLocaleString();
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
