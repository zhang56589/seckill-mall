<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { adminCreate, adminList, adminUpdate } from '../api';
import type { Product } from '../types';

const list = ref<Product[]>([]);
const loading = ref(false);
const visible = ref(false);
const editingId = ref<number | null>(null);
const form = reactive({
  name: '',
  cover: '',
  original_price: 0,
  seckill_price: 0,
  stock: 0,
  range: [] as string[],
  reset_buyers: false,
});

async function load() {
  loading.value = true;
  try {
    const res = await adminList();
    list.value = res.data;
  } finally {
    loading.value = false;
  }
}

onMounted(load);

function openCreate() {
  editingId.value = null;
  Object.assign(form, {
    name: '',
    cover: '',
    original_price: 199,
    seckill_price: 99,
    stock: 10,
    range: [],
    reset_buyers: true,
  });
  visible.value = true;
}

function openEdit(row: Product) {
  editingId.value = row.id;
  Object.assign(form, {
    name: row.name,
    cover: row.cover,
    original_price: row.original_price,
    seckill_price: row.seckill_price,
    stock: row.stock,
    range: [row.start_time, row.end_time],
    reset_buyers: false,
  });
  visible.value = true;
}

function toSql(v: string) {
  // Element Plus 可能给出带 T 或毫秒的字符串
  return v.replace('T', ' ').slice(0, 19);
}

async function save() {
  if (!form.range || form.range.length !== 2) {
    ElMessage.warning('请选择活动时间');
    return;
  }
  const body = {
    name: form.name,
    cover: form.cover,
    original_price: form.original_price,
    seckill_price: form.seckill_price,
    stock: form.stock,
    start_time: toSql(String(form.range[0])),
    end_time: toSql(String(form.range[1])),
    reset_buyers: form.reset_buyers,
  };
  if (editingId.value) {
    await adminUpdate(editingId.value, body);
    ElMessage.success('已保存，库存已同步 Redis');
  } else {
    await adminCreate(body);
    ElMessage.success('已新增');
  }
  visible.value = false;
  await load();
}
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="bar">
      <h2>秒杀商品管理</h2>
      <el-button type="primary" @click="openCreate">新增商品</el-button>
    </div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="名称" min-width="140" />
      <el-table-column prop="original_price" label="原价" width="90" />
      <el-table-column prop="seckill_price" label="秒杀价" width="90" />
      <el-table-column prop="stock" label="库存" width="80" />
      <el-table-column prop="start_time" label="开始" width="170" />
      <el-table-column prop="end_time" label="结束" width="170" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="visible" :title="editingId ? '编辑商品' : '新增商品'" width="520px">
      <el-form label-width="90px">
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="封面 URL">
          <el-input v-model="form.cover" />
        </el-form-item>
        <el-form-item label="原价">
          <el-input-number v-model="form.original_price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="秒杀价">
          <el-input-number v-model="form.seckill_price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="库存">
          <el-input-number v-model="form.stock" :min="0" />
        </el-form-item>
        <el-form-item label="活动时间">
          <el-date-picker
            v-model="form.range"
            type="datetimerange"
            start-placeholder="开始"
            end-placeholder="结束"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item v-if="editingId" label="重置已购">
          <el-switch v-model="form.reset_buyers" />
          <span class="tip">打开后允许同一用户再次抢（演示用）</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
