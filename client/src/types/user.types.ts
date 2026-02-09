export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  role: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateUserDto {
  nome: string;
  email: string;
  role: string;
  password?: string; // Optional in UI if we generate one, but required by backend DTO logic usually
}

export interface UpdateUserDto {
  nome: string;
  role: string;
  newPassword?: string;
}

export interface UpdateProfileDto {
  nome: string;
  newPassword?: string;
}
