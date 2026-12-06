<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { clearSession, userRef } from './auth';

const route = useRoute();
const router = useRouter();
const user = userRef;

function logout() {
  clearSession();
  router.push('/login');
}
</script>

<template>
  <el-container>
    <el-header class="header">
      <div class="brand" @click="router.push('/')">秒杀商城</div>
      <el-menu mode="horizontal" :ellipsis="false" :default-active="route.path" router>
        <el-menu-item index="/">秒杀列表</el-menu-item>
        <el-menu-item index="/orders">我的订单</el-menu-item>
        <el-menu-item v-if="user?.role === 'admin'" index="/admin">后台管理</el-menu-item>
      </el-menu>
      <div class="right">
        <template v-if="user">
          <span class="uname">{{ user.username }}</span>
          <el-button size="small" @click="logout">退出</el-button>
        </template>
        <template v-else>
          <el-button size="small" type="primary" @click="router.push('/login')">登录</el-button>
          <el-button size="small" @click="router.push('/register')">注册</el-button>
        </template>
      </div>
    </el-header>
    <el-main>
      <router-view :key="route.fullPath" />
    </el-main>
  </el-container>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  padding: 0 20px;
}
.brand {
  font-weight: 700;
  font-size: 18px;
  margin-right: 16px;
  cursor: pointer;
  white-space: nowrap;
}
.el-menu {
  flex: 1;
  border-bottom: none;
}
.right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.uname {
  color: #606266;
  margin-right: 4px;
}
</style>
