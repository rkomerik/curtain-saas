import { apiService } from './api.service';
import { ENDPOINTS } from '../config/api';
import type { LoginRequest, RegisterRequest, AuthResponse } from '../types/auth.types';

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(
      ENDPOINTS.auth.login,
      credentials
    );
    
    // Store token and user info
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('user_id', response.userId);
    localStorage.setItem('tenant_id', response.tenantId);
    localStorage.setItem('user_role', response.role);
    
    return response;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(
      ENDPOINTS.auth.register,
      data
    );
    
    // Auto-login after registration
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('user_id', response.userId);
    localStorage.setItem('tenant_id', response.tenantId);
    localStorage.setItem('user_role', response.role);
    
    return response;
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('tenant_id');
    localStorage.removeItem('user_role');
    window.location.href = '/login';
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  getUserRole(): string | null {
    return localStorage.getItem('user_role');
  }

  getTenantId(): string | null {
    return localStorage.getItem('tenant_id');
  }
}

export const authService = new AuthService();
