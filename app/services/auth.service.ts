import { api } from "./api";
import { LoginViewModel } from "../types/Auth/authtype";

export const authService = {
  //Login function
  login: (data: LoginViewModel) =>
    api.post(`/Account/loginForITAdmin`, data),

  //forgot password function
  forgot_password: (data: any) =>
    api.post(`/Account/forgotPassword`, data),

  //reset password function
  reset_password: (data: any, token: string) =>
    api.post(`/Account/ResetPassword/${token}`, data),

  //get user by token
  getUserById: (token: string, expireTime: string, hashValue: string) =>
    api.get(`/User/GetUserFromToken/${token}?expireTime=${expireTime}&hash=${hashValue}`, {
      params: {
        IsforItAdmin: true,
      },
    })
      .then((res) => ({
        data: res.data,
  })),
};
