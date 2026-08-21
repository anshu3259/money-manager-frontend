import { api } from './client';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/types/auth';

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const res = await api.post('/api/auth/login', {
      email: data.email,
      password: data.password,
    });
    const d = res.data;
    const token = d.token || d.accessToken || d.jwt || '';
    const user: User = d.user || {
      id: String(d.id || d.userId || ''),
      name: d.name || d.fullName || d.username || data.email.split('@')[0],
      fullName: d.fullName || d.name,
      email: d.email || data.email,
      phone: d.phone,
      avatarUrl: d.avatarUrl,
      roles: d.roles,
    };
    return { token, user };
  },
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const res = await api.post('/api/auth/register', {
      fullName: data.fullName,
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      password: data.password,
    });
    const d = res.data;
    const token = d.token || d.accessToken || d.jwt || '';
    const user: User = d.user || {
      id: String(d.id || d.userId || ''),
      name: d.name || d.fullName || data.fullName,
      fullName: d.fullName || d.name || data.fullName,
      email: d.email || data.email,
      phone: d.phone || data.phone,
      avatarUrl: d.avatarUrl,
      roles: d.roles,
    };
    return { token, user };
  },
};

