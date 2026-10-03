import { apiClient } from '../../../services/api.client';
import type { ApiResponse } from '../../../types/api.types';
import type {
  LoginResponseData,
  RegisterRequestPayload,
  VerifyEmailPayload,
  ResetPasswordPayload,
  ChangePasswordPayload,
  TotpSetupResponseData,
  UserSummary,
  OtpPurpose,
} from '../../../types/auth.types';

export const authApiService = {
  async register(payload: RegisterRequestPayload): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/register', payload);
    return res.data;
  },

  async verifyEmail(payload: VerifyEmailPayload): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/verify-email', payload);
    return res.data;
  },

  async resendOtp(email: string, purpose: OtpPurpose): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/otp/resend', { email, purpose });
    return res.data;
  },

  async login(payload: { email: string; password: string; totpCode?: string }): Promise<ApiResponse<LoginResponseData>> {
    const res = await apiClient.post<ApiResponse<LoginResponseData>>('/auth/login', payload);
    return res.data;
  },

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/reset-password', payload);
    return res.data;
  },

  async logout(): Promise<ApiResponse<null>> {
    const refreshToken = localStorage.getItem('campus_care_refresh_token');
    const res = await apiClient.post<ApiResponse<null>>('/auth/logout', { refreshToken });
    return res.data;
  },

  async logoutAll(): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/logout-all');
    return res.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/change-password', payload);
    return res.data;
  },

  async setupTotp(): Promise<ApiResponse<TotpSetupResponseData>> {
    const res = await apiClient.post<ApiResponse<TotpSetupResponseData>>('/auth/2fa/setup');
    return res.data;
  },

  async enableTotp(code: string): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/2fa/enable', { code });
    return res.data;
  },

  async getMyProfile(): Promise<ApiResponse<UserSummary>> {
    const res = await apiClient.get<ApiResponse<UserSummary>>('/users/me');
    return res.data;
  },
};
