import { createRouter, createWebHistory } from 'vue-router';
import { getUser } from '../auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('../views/ProductList.vue') },
    { path: '/login', component: () => import('../views/Login.vue') },
    { path: '/register', component: () => import('../views/Register.vue') },
    {
      path: '/orders',
      component: () => import('../views/Orders.vue'),
      meta: { auth: true },
    },
    {
      path: '/admin',
      component: () => import('../views/Admin.vue'),
      meta: { auth: true, admin: true },
    },
  ],
});

router.beforeEach((to) => {
  const user = getUser();
  if (to.meta.auth && !user) return '/login';
  if (to.meta.admin && user?.role !== 'admin') return '/';
  return true;
});

export default router;
