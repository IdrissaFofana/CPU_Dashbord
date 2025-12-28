import { axiosMockInstance } from '@/lib/axios.instance';
import { User } from '@/lib/interfaces';
import { CreateUserDto, UpdateUserDto } from '@/lib/dtos/users';

const usersService = {
  async getAll(): Promise<User[]> {
    const response = await axiosMockInstance.get<{ data: User[] }>('/users');
    return response.data.data;
  },

  async getById(id: string): Promise<User> {
    const response = await axiosMockInstance.get<{ data: User }>(`/users/${id}`);
    return response.data.data;
  },

  async create(data: CreateUserDto): Promise<User> {
    const response = await axiosMockInstance.post<{ data: User }>('/users', data);
    return response.data.data;
  },

  async update(id: string, data: UpdateUserDto): Promise<User> {
    const response = await axiosMockInstance.put<{ data: User }>(`/users/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await axiosMockInstance.delete(`/users/${id}`);
  },
};

export default usersService;

