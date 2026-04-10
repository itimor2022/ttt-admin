<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">钱包利息发放记录</p>
        </div>
        <div class="flex items-center h-50px">
          <el-form inline>
            <el-form-item class="mb-0 !mr-16px">
              <el-input v-model="queryFrom.uid" placeholder="用户UID" clearable style="width: 200px" />
            </el-form-item>
            <el-form-item class="mb-0 !mr-16px">
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                style="width: 300px"
              />
            </el-form-item>
            <el-form-item class="mb-0 !mr-0">
              <el-button type="primary" @click="fetchInterestRecords">查询</el-button>
              <el-button @click="resetForm">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <div class="mb-12px">
          <el-card class="w-full">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">统计信息</span>
              </div>
            </template>
            <div class="grid grid-cols-4 gap-12px">
              <div class="el-card bg-blue-50 border-blue-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">总发放次数</div>
                  <div class="text-2xl font-bold text-blue-600 mt-4">{{ statistics.total_count || 0 }}</div>
                </div>
              </div>
              <div class="el-card bg-green-50 border-green-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">总发放金额</div>
                  <div class="text-2xl font-bold text-green-600 mt-4">¥{{ ((statistics.total_amount || 0) / 100).toFixed(2) }}</div>
                </div>
              </div>
              <div class="el-card bg-yellow-50 border-yellow-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">今日发放次数</div>
                  <div class="text-2xl font-bold text-yellow-600 mt-4">{{ statistics.today_count || 0 }}</div>
                </div>
              </div>
              <div class="el-card bg-red-50 border-red-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">今日发放金额</div>
                  <div class="text-2xl font-bold text-red-600 mt-4">¥{{ ((statistics.today_amount || 0) / 100).toFixed(2) }}</div>
                </div>
              </div>
            </div>
          </el-card>
        </div>
        <el-card class="w-full">
          <template #header>
            <div class="flex justify-between items-center">
              <span class="font-600">发放记录</span>
            </div>
          </template>
          <div v-if="loading" class="flex items-center justify-center h-60px">
            <el-spinner size="30" />
          </div>
          <div v-else>
            <el-table v-loading="loading" :data="interestRecords" :border="true" style="width: 100%">
              <el-table-column type="index" width="50" align="center" label="#" />
              <el-table-column prop="uid" label="用户UID" width="180" />
              <el-table-column prop="amount" label="发放金额" width="120" align="right">
                <template #default="{ row }">
                  <span class="text-green-600 font-bold">¥{{ (row.amount / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="balance_before" label="发放前余额" width="150" align="right">
                <template #default="{ row }">
                  <span>¥{{ (row.balance_before / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="balance_after" label="发放后余额" width="150" align="right">
                <template #default="{ row }">
                  <span>¥{{ (row.balance_after / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="interest_rate" label="适用利率" width="120" align="right">
                <template #default="{ row }">
                  <span>{{ row.interest_rate }}%</span>
                </template>
              </el-table-column>
              <el-table-column prop="created_at" label="发放时间" width="170" />
              <el-table-column prop="remark" label="备注" min-width="120" />
            </el-table>
            <div class="mt-8px flex justify-between items-center">
              <div class="text-gray-500">
                共 {{ total }} 条记录
              </div>
              <el-pagination
                v-model:current-page="queryFrom.page"
                v-model:page-size="queryFrom.page_size"
                :page-sizes="[15, 20, 30, 50, 100]"
                :background="true"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
                @size-change="onSizeChange"
                @current-change="onCurrentChange"
              />
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 钱包利息发放记录
  isAffix: false
</route>

<script lang="ts" setup>
import { ElMessage } from 'element-plus';
import { getInterestRecords, getInterestStatistics } from '@/api/wallet';

const loading = ref(false);
const interestRecords = ref<any[]>([]);
const total = ref(0);
const statistics = ref({
  total_count: 0,
  total_amount: 0,
  today_count: 0,
  today_amount: 0
});

const dateRange = ref<string[]>([]);

const queryFrom = reactive({
  uid: '',
  start_date: '',
  end_date: '',
  page_size: 15,
  page: 1
});

const fetchInterestRecords = async () => {
  // 更新日期范围
  if (dateRange.value && dateRange.value.length === 2) {
    queryFrom.start_date = dateRange.value[0];
    queryFrom.end_date = dateRange.value[1];
  } else {
    queryFrom.start_date = '';
    queryFrom.end_date = '';
  }
  
  loading.value = true;
  try {
    const res = await getInterestRecords(queryFrom);
    interestRecords.value = res.list || [];
    total.value = res.total || 0;
  } catch (e: any) {
    ElMessage.error(e?.message || '获取记录失败');
    interestRecords.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const fetchInterestStatistics = async () => {
  try {
    const res = await getInterestStatistics();
    statistics.value = res;
  } catch (e: any) {
    ElMessage.error(e?.message || '获取统计信息失败');
  }
};

const onSizeChange = (size: number) => {
  queryFrom.page_size = size;
  fetchInterestRecords();
};

const onCurrentChange = (current: number) => {
  queryFrom.page = current;
  fetchInterestRecords();
};

const resetForm = () => {
  queryFrom.uid = '';
  dateRange.value = [];
  queryFrom.start_date = '';
  queryFrom.end_date = '';
  queryFrom.page = 1;
  fetchInterestRecords();
};

onMounted(() => {
  fetchInterestRecords();
  fetchInterestStatistics();
});
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}

.mb-12px {
  margin-bottom: 12px;
}

.mt-8px {
  margin-top: 8px;
}

.mt-4 {
  margin-top: 4px;
}

.mr-16px {
  margin-right: 16px;
}

.grid {
  display: grid;
}

.grid-cols-4 {
  grid-template-columns: repeat(4, 1fr);
}

.gap-12px {
  gap: 12px;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.justify-center {
  justify-content: center;
}

.text-center {
  text-align: center;
}

.font-600 {
  font-weight: 600;
}

.text-sm {
  font-size: 14px;
}

.text-2xl {
  font-size: 24px;
}

.text-gray-500 {
  color: #606266;
}

.text-gray-600 {
  color: #303133;
}

.text-blue-600 {
  color: #409eff;
}

.text-green-600 {
  color: #67c23a;
}

.text-yellow-600 {
  color: #e6a23c;
}

.text-red-600 {
  color: #f56c6c;
}

.bg-blue-50 {
  background-color: #ecf5ff;
}

.border-blue-200 {
  border-color: #d9ecff;
}

.bg-green-50 {
  background-color: #f0f9eb;
}

.border-green-200 {
  border-color: #e1f5e9;
}

.bg-yellow-50 {
  background-color: #fdf6ec;
}

.border-yellow-200 {
  border-color: #faecd8;
}

.bg-red-50 {
  background-color: #fef0f0;
}

.border-red-200 {
  border-color: #fde2e2;
}

.h-60px {
  height: 60px;
}
</style>