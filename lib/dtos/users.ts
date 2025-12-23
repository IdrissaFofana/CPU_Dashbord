export interface CreateUserDto {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

export interface UpdateUserDto {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

