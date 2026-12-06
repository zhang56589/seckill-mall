import { ref } from 'vue';
import type { User } from './types';

function readUser(): User | null {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export const userRef = ref<User | null>(readUser());

export function getUser(): User | null {
  return userRef.value;
}

export function setSession(token: string, user: User) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  userRef.value = user;
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  userRef.value = null;
}
