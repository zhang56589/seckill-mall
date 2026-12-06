<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchOrders } from '../api';
import type { Order } from '../types';

const list = ref<Order[]>([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const res = await fetchOrders();
    list.value = res.data;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="page" v-loading="loading">
    <h2>我的订单</h2>
    <el-empty v-if="!loading && list.length === 0" description="还没有订单，去秒杀列表看看" />
    <el-table v-else :data="list" stripe>
      <el-table-column label="商品" min-width="220">
        <template #default="{ row }">
          <div class="goods">
            <img :src="row.cover" alt="" />
            <span>{{ row.name }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="price" label="成交价" width="120">
        <template #default="{ row }">¥{{ row.price }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag type="success" v-if="row.status === 'paid'">已支付</el-tag>
          <el-tag v-else>{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="下单时间" width="180" />
    </el-table>
  </div>
</template>

<style scoped>
.goods {
  display: flex;
  align-items: center;
  gap: 10px;
}
.goods img {
  width: 56px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}
</style>
