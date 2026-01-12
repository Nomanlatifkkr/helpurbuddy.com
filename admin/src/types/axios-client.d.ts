// src/types/axios-client.d.ts
import { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

declare module 'axios' {
  export interface AxiosResponse<T = any> extends Promise<T> {}
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  token?: string;
  user?: any;
  data?: T;
  [key: string]: any;
}

export interface ApiError {
  success: boolean;
  message: string;
  error?: any;
}

declare const axiosClient: AxiosInstance & {
  <T = any>(config: AxiosRequestConfig): Promise<ApiResponse<T>>;
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
};

export default axiosClient;