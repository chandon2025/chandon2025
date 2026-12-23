export interface RegisterInput {
  fullName: string;
  email: string;
  studentId: string;
  university: string;
  department: string;
  semester: string;
  phoneNumber: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}
