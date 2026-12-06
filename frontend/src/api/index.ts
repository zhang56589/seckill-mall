import http from './http';
import type { ApiResult, Order, Product, User } from '../types';

export const login = (username: string, password: string) =>
  http.post<unknown, ApiResult<{ token: string; user: User }>>('/auth/login', {
    username,
    password,
  });

export const register = (username: string, password: string) =>
  http.post<unknown, ApiResult<{ token: string; user: User }>>('/auth/register', {
    username,
    password,
  });

export const fetchProducts = () =>
  http.get<unknown, ApiResult<Product[]>>('/products');

export const seckillBuy = (id: number) =>
  http.post<unknown, ApiResult<{ orderId: number }>>(`/seckill/${id}`);

export const fetchOrders = () => http.get<unknown, ApiResult<Order[]>>('/orders');

export const adminList = () => http.get<unknown, ApiResult<Product[]>>('/admin/products');

export const adminCreate = (body: Record<string, unknown>) =>
  http.post<unknown, ApiResult<{ id: number }>>('/admin/products', body);

export const adminUpdate = (id: number, body: Record<string, unknown>) =>
  http.put<unknown, ApiResult<unknown>>(`/admin/products/${id}`, body);
