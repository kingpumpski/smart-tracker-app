export const SYSTEM_PERMISSIONS = [
  "customers.read",
  "customers.manage",
  "staff.manage",
  "warehouses.manage",
  "packages.manage",
  "containers.manage",
  "repacking.manage",
  "deliveries.manage",
  "payments.manage",
  "refunds.approve",
  "finance.read",
  "finance.manage",
  "products.manage",
  "orders.manage",
  "support.manage",
  "notifications.manage",
  "settings.manage",
  "audit.read",
] as const;

export type SystemPermission = (typeof SYSTEM_PERMISSIONS)[number];
