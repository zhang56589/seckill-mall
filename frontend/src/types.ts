export type Role = 'user' | 'admin';
export type ActivityStatus = 'upcoming' | 'ongoing' | 'ended';

export interface User {
  id: number;
  username: string;
  role: Role;
}

export interface Product {
  id: number;
  name: string;
  cover: string;
  original_price: number;
  seckill_price: number;
  stock: number;
  start_time: string;
  end_time: string;
  status: ActivityStatus;
}

export interface Order {
  id: number;
  price: number;
  status: string;
  created_at: string;
  product_id: number;
  name: string;
  cover: string;
}

export interface ApiResult<T> {
  code: number;
  message?: string;
  data: T;
}
