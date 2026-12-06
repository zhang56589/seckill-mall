<script setup lang="ts">
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { login } from '../api';
import { setSession } from '../auth';

const router = useRouter();
const form = reactive({ username: 'demo', password: '123456' });

async function onSubmit() {
  const res = await login(form.username, form.password);
  setSession(res.data.token, res.data.user);
  ElMessage.success('登录成功');
  router.push('/');
}
</script>

<template>
  <el-card class="auth-card">
    <h2>登录</h2>
    <p class="hint">演示账号 demo / 123456，管理员 admin / 123456</p>
    <el-form @submit.prevent="onSubmit">
      <el-form-item label="用户名">
        <el-input v-model="form.username" />
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="form.password" type="password" show-password />
      </el-form-item>
      <el-button type="primary" style="width: 100%" native-type="submit">登录</el-button>
    </el-form>
    <p class="link">
      没有账号？
      <el-link type="primary" @click="router.push('/register')">去注册</el-link>
    </p>
  </el-card>
</template>

<style scoped>
h2 {
  margin: 0 0 8px;
}
.hint {
  color: #909399;
  font-size: 13px;
}
.link {
  margin-top: 16px;
  text-align: center;
}
</style>
