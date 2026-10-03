export type Role = 'STUDENT' | 'FACULTY' | 'ADMIN';
export type AccountStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'LOCKED';
export type OtpPurpose = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'SENSITIVE_ACTION';

export interface UserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  accountStatus: AccountStatus;
  is2faEnabled: boolean;
  avatarUrl?: string;
  permissions: string[];
}

export interface LoginResponseData {
  requires2fa: boolean;
  token?: {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresInMs: number;
    refreshTokenExpiresInMs: number;
  };
  user?: UserSummary;
}

export interface RegisterRequestPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: Role;
  identifier: string; // Roll number for student, Employee ID for faculty
  department?: string;
  semester?: number;
  designation?: string;
}

export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface TotpSetupResponseData {
  secret: string;
  qrCodeUri: string;
  manualEntryKey: string;
}
