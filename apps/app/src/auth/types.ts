export type AuthUser = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
};

export type AuthState = {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean;
  error?: string | null;
};

