export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  tenantName: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerFullName: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  tenantId: string;
  role: string;
  email: string;
  expiresAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  tenantId: string;
}
