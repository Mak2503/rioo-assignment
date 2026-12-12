export interface User {
  email: string;
  role: "MANAGER";
}

export interface LoginInput {
  email: string;
  password: string;
}
