export interface User {
  id: string;
  name: string;
  fullName?: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  roles?: string[];
}

export interface AuthResponse {
  token: string;
  accessToken?: string;
  tokenType?: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  fullName: string;
  name?: string;
  email: string;
  phone: string;
  password: string;
}

