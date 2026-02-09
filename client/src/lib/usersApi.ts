import { api } from "./api";
import { UserProfile, CreateUserDto, UpdateUserDto, UpdateProfileDto } from "@/types/user.types";

export const usersApi = {
  getAll: async () => {
    const response = await api.get<any>("/users");
    return response.data.data as UserProfile[];
  },

  getById: async (id: string) => {
    const response = await api.get<any>(`/users/${id}`);
    return response.data.data as UserProfile;
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post<any>("/users/me/avatar", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data.data as UserProfile;
  },

  create: async (data: CreateUserDto) => {
    const response = await api.post<any>("/users", data);
    return response.data.data as UserProfile;
  },

  update: async (id: string, data: UpdateUserDto) => {
    const response = await api.put<any>(`/users/${id}`, data);
    return response.data.data as UserProfile;
  },

  getMe: async () => {
    const response = await api.get<any>("/users/me");
    return response.data.data as UserProfile;
  },

  updateProfile: async (data: UpdateProfileDto) => {
    const response = await api.put<any>("/users/me", data);
    return response.data.data as UserProfile;
  },

  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  },
};
