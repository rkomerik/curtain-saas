export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  tenantName: string;
  ownerFirstName: string;
  ownerLastName: string;
  ownerEmail: string;
  ownerPassword: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  tenantId: number;
  email: string;
  role: string;
}

export interface User {
  id: number;
  tenantId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}
