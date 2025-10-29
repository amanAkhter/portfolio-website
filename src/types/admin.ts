export type AdminRole = "superAdmin";

export type Admin = {
  uid: string;
  role: AdminRole;
  email: string;
  displayName: string;
  createdAt: string;
};

export type AdminSession = {
  id: string;
  deviceLabel: string;
  userAgent: string;
  createdAt: string;
  lastActiveAt: string;
  current: boolean;
};
