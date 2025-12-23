'use client';

import { useState, useCallback } from 'react';
import { useAsync } from '../common/useAsync';
import userService from '@/lib/services/users.service';
import { CreateUserDto, UpdateUserDto } from '@/lib/dtos/users';
import { User } from '@/lib/interfaces';

export const useUsers = () => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const {
    data: users,
    isLoading: isLoadingUsers,
    error: usersError,
    execute: fetchUsers,
    reset: resetUsers,
  } = useAsync<User[]>(() => userService.getAll(), false);

  const {
    data: user,
    isLoading: isLoadingUser,
    error: userError,
    execute: fetchUser,
    reset: resetUser,
  } = useAsync<User>((id: string) => userService.getById(id), false);

  const {
    data: newUser,
    isLoading: isCreating,
    error: createError,
    execute: createUser,
    reset: resetCreate,
  } = useAsync<User>((data: CreateUserDto) => userService.create(data), false);

  const {
    data: updatedUser,
    isLoading: isUpdating,
    error: updateError,
    execute: updateUser,
    reset: resetUpdate,
  } = useAsync<User>((id: string, data: UpdateUserDto) => userService.update(id, data), false);

  const {
    isLoading: isDeleting,
    error: deleteError,
    execute: deleteUser,
    reset: resetDelete,
  } = useAsync<void>((id: string) => userService.delete(id), false);

  const handleSelectUser = useCallback((user: User | null) => {
    setSelectedUser(user);
  }, []);

  return {
    users: users || [],
    user,
    selectedUser,
    isLoadingUsers,
    isLoadingUser,
    isCreating,
    isUpdating,
    isDeleting,
    usersError,
    userError,
    createError,
    updateError,
    deleteError,
    fetchUsers,
    fetchUser,
    createUser,
    updateUser,
    deleteUser,
    handleSelectUser,
    resetUsers,
    resetUser,
    resetCreate,
    resetUpdate,
    resetDelete,
  };
};

