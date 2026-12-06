<script setup lang="ts">
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { register } from '../api';
import { setSession } from '../auth';

const router = useRouter();
const form = reactive({ username: '', password: '' });

async function onSubmit() {
  const res = await register(form.username, form.password);
  setSession(res.data.token, res.data.user);
  ElMessage.success('注册成功');
  router.push('/');
}
</script>

<template>
  <el-card class="auth-card">
    <h2>注册</h2>
    <el-form @submit.prevent="onSubmit">
      <el-form-item label="用户名">
        <el-input v-model="form.username" placeholder="至少 3 位" />
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="form.password" type="password" show-password placeholder="至少 6 位" />
      </el-form-item>
      <el-button type="primary" style="width: 100%" native-type="submit">注册并登录</el-button>
    </el-form>
  </el-card>
</template>
