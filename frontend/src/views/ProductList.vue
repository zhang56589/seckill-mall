<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { fetchProducts, seckillBuy } from '../api';
import type { Product } from '../types';
import type { ActivityStatus } from '../types';
import { formatRemain, parseDbTime, statusLabel, statusTag } from '../utils/time';
import { getUser } from '../auth';

const router = useRouter();
const list = ref<Product[]>([]);
const loading = ref(false);
const buyingId = ref<number | null>(null);
const now = ref(Date.now());
let timer = 0;

onMounted(async () => {
  timer = window.setInterval(() => {
    now.value = Date.now();
  }, 1000);
  loading.value = true;
  try {
    const res = await fetchProducts();
    list.value = res.data;
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => clearInterval(timer));

function liveStatus(p: Product): ActivityStatus {
  const start = parseDbTime(p.start_time).getTime();
  const end = parseDbTime(p.end_time).getTime();
  if (now.value < start) return 'upcoming';
  if (now.value > end) return 'ended';
  return 'ongoing';
}

function remainText(p: Product) {
  const start = parseDbTime(p.start_time).getTime();
  const end = parseDbTime(p.end_time).getTime();
  if (now.value < start) return `距开始 ${formatRemain(start - now.value)}`;
  if (now.value <= end) return `距结束 ${formatRemain(end - now.value)}`;
  return '活动已结束';
}

function canBuy(p: Product) {
  const start = parseDbTime(p.start_time).getTime();
  const end = parseDbTime(p.end_time).getTime();
  return now.value >= start && now.value <= end && p.stock > 0;
}

async function buy(p: Product) {
  if (!getUser()) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }
  buyingId.value = p.id;
  try {
    const res = await seckillBuy(p.id);
    ElMessage.success(res.message || '抢购成功');
    p.stock = Math.max(0, p.stock - 1);
    router.push('/orders');
  } finally {
    buyingId.value = null;
  }
}
</script>

<template>
  <div class="page" v-loading="loading">
    <h2>今日秒杀</h2>
    <el-row :gutter="16">
      <el-col v-for="p in list" :key="p.id" :xs="24" :sm="12" :md="8">
        <el-card class="card" shadow="hover">
          <img class="cover" :src="p.cover || 'https://picsum.photos/400/280'" :alt="p.name" />
          <div class="name">{{ p.name }}</div>
          <div>
            <span class="price-origin">¥{{ p.original_price }}</span>
            <span class="price-sale">¥{{ p.seckill_price }}</span>
          </div>
          <div class="meta">
            <el-tag :type="statusTag[liveStatus(p)]" size="small">{{ statusLabel[liveStatus(p)] }}</el-tag>
            <span>库存 {{ p.stock }}</span>
          </div>
          <div class="countdown">{{ remainText(p) }}</div>
          <el-button
            type="danger"
            style="width: 100%; margin-top: 12px"
            :disabled="!canBuy(p)"
            :loading="buyingId === p.id"
            @click="buy(p)"
          >
            {{ canBuy(p) ? '立即抢购' : p.stock <= 0 && liveStatus(p) === 'ongoing' ? '已售罄' : '暂不可抢' }}
          </el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.card {
  margin-bottom: 16px;
}
.cover {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: 6px;
}
.name {
  font-size: 16px;
  font-weight: 600;
  margin: 10px 0 6px;
}
.meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 8px 0;
  color: #606266;
  font-size: 13px;
}
</style>
