<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">钱包余额管理</p>
        </div>
        <div class="flex items-center h-50px">
          <el-form inline>
            <el-form-item class="mb-0 !mr-16px">
              <el-input v-model="queryFrom.uid" placeholder="用户UID" clearable style="width: 200px" />
            </el-form-item>
            <el-form-item class="mb-0 !mr-0">
              <el-button type="primary" @click="fetchUserBalance">查询</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <div v-if="loading" class="flex items-center justify-center h-full">
          <el-spinner size="40" />
        </div>
        <div v-else-if="userBalance" class="space-y-12px">
          <el-card class="w-full">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">用户基本信息</span>
                <el-button type="primary" @click="adjustUserBalance">调整余额</el-button>
              </div>
            </template>
            <el-descriptions :column="3" border>
              <el-descriptions-item label="用户UID">{{ userBalance.uid }}</el-descriptions-item>
              <el-descriptions-item label="真实姓名">{{ userBalance.real_name || '未设置' }}</el-descriptions-item>
              <el-descriptions-item label="身份证号">{{ userBalance.id_card || '未设置' }}</el-descriptions-item>
              <el-descriptions-item label="实名认证状态">{{ getRealNameStatusText(userBalance.real_name_status) }}</el-descriptions-item>
              <el-descriptions-item label="是否设置支付密码">{{ userBalance.has_pay_pwd ? '是' : '否' }}</el-descriptions-item>
              <el-descriptions-item label="钱包状态">{{ userBalance.status === 1 ? '正常' : '冻结' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
          
          <el-card class="w-full">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">余额信息</span>
              </div>
            </template>
            <div class="grid grid-cols-3 gap-12px">
              <div class="el-card bg-blue-50 border-blue-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">可用余额</div>
                  <div class="text-2xl font-bold text-blue-600 mt-4">¥{{ (userBalance.balance / 100).toFixed(2) }}</div>
                </div>
              </div>
              <div class="el-card bg-yellow-50 border-yellow-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">冻结金额</div>
                  <div class="text-2xl font-bold text-yellow-600 mt-4">¥{{ (userBalance.frozen / 100).toFixed(2) }}</div>
                </div>
              </div>
              <div class="el-card bg-green-50 border-green-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">累计充值</div>
                  <div class="text-2xl font-bold text-green-600 mt-4">¥{{ (userBalance.total_recharge / 100).toFixed(2) }}</div>
                </div>
              </div>
              <div class="el-card bg-purple-50 border-purple-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">累计提现</div>
                  <div class="text-2xl font-bold text-purple-600 mt-4">¥{{ (userBalance.total_withdraw / 100).toFixed(2) }}</div>
                </div>
              </div>
              <div class="el-card bg-red-50 border-red-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">累计利息</div>
                  <div class="text-2xl font-bold text-red-600 mt-4">¥{{ (userBalance.interest / 100).toFixed(2) }}</div>
                </div>
              </div>
              <div class="el-card bg-indigo-50 border-indigo-200">
                <div class="text-center">
                  <div class="text-gray-600 text-sm">今日利息</div>
                  <div class="text-2xl font-bold text-indigo-600 mt-4">¥{{ (userBalance.today_interest / 100).toFixed(2) }}</div>
                </div>
              </div>
            </div>
          </el-card>
          
          <el-card class="w-full">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">利率信息</span>
              </div>
            </template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="年化利率">{{ userBalance.interest_rate }}%</el-descriptions-item>
              <el-descriptions-item label="钱包创建时间">{{ userBalance.created_at }}</el-descriptions-item>
              <el-descriptions-item label="最后更新时间">{{ userBalance.updated_at }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
          
          <el-button type="default" @click="resetView">返回余额用户列表</el-button>
        </div>
        <div v-else class="flex-1 flex flex-col">
          <el-card class="w-full mb-12px">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">有余额的用户列表</span>
              </div>
            </template>
            <el-table :data="balanceList" style="width: 100%">
              <el-table-column prop="uid" label="用户UID" width="200" />
              <el-table-column label="可用余额" width="150">
                <template #default="scope">
                  <span>¥{{ (scope.row.balance / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="冻结金额" width="150">
                <template #default="scope">
                  <span>¥{{ (scope.row.frozen / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="累计充值" width="150">
                <template #default="scope">
                  <span>¥{{ (scope.row.total_recharge / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="累计利息" width="150">
                <template #default="scope">
                  <span>¥{{ (scope.row.interest / 100).toFixed(2) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="实名认证状态" width="150">
                <template #default="scope">
                  <span>{{ getRealNameStatusText(scope.row.real_name_status) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="viewUserBalance(scope.row.uid)">查看详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="flex justify-end mt-12px">
              <el-pagination
                v-model:current-page="pagination.current"
                v-model:page-size="pagination.size"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="pagination.total"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 钱包余额管理
  isAffix: false
</route>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getUserBalance, getBalanceList } from '@/api/wallet';

const loading = ref(false);
const userBalance = ref<any>(null);
const balanceList = ref<any[]>([]);

const queryFrom = reactive({
  uid: ''
});

const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

const fetchUserBalance = async () => {
  if (!queryFrom.uid) {
    ElMessage.warning('请输入用户UID');
    return;
  }
  
  loading.value = true;
  try {
    const res = await getUserBalance(queryFrom.uid);
    userBalance.value = res;
  } catch (e: any) {
    ElMessage.error(e?.message || '查询失败');
    userBalance.value = null;
  } finally {
    loading.value = false;
  }
};

const fetchBalanceList = async () => {
  loading.value = true;
  try {
    const res = await getBalanceList({
      page: pagination.current,
      page_size: pagination.size
    });
    balanceList.value = res;
  } catch (e: any) {
    ElMessage.error(e?.message || '获取余额用户列表失败');
    balanceList.value = [];
  } finally {
    loading.value = false;
  }
};

const viewUserBalance = async (uid: string) => {
  queryFrom.uid = uid;
  await fetchUserBalance();
};

const resetView = () => {
  userBalance.value = null;
  fetchBalanceList();
};

const adjustUserBalance = () => {
  if (userBalance.value) {
    // 跳转到余额调整页面，并传递用户UID
    window.location.href = `/wallet/balance-adjust?uid=${userBalance.value.uid}`;
  }
};

const handleSizeChange = (size: number) => {
  pagination.size = size;
  fetchBalanceList();
};

const handleCurrentChange = (current: number) => {
  pagination.current = current;
  fetchBalanceList();
};

const getRealNameStatusText = (status: number) => {
  switch (status) {
    case 0:
      return '未认证';
    case 1:
      return '认证中';
    case 2:
      return '已认证';
    case 3:
      return '认证失败';
    default:
      return '未知';
  }
};

// 页面加载时默认获取余额用户列表
onMounted(() => {
  fetchBalanceList();
});
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}

.space-y-12px {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.grid {
  display: grid;
}

.grid-cols-3 {
  grid-template-columns: repeat(3, 1fr);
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

.mt-4 {
  margin-top: 4px;
}

.text-sm {
  font-size: 14px;
}

.text-2xl {
  font-size: 24px;
}

.text-gray-600 {
  color: #606266;
}

.text-blue-600 {
  color: #409eff;
}

.text-yellow-600 {
  color: #e6a23c;
}

.text-green-600 {
  color: #67c23a;
}

.text-purple-600 {
  color: #909399;
}

.text-red-600 {
  color: #f56c6c;
}

.text-indigo-600 {
  color: #8a8f98;
}

.bg-blue-50 {
  background-color: #ecf5ff;
}

.border-blue-200 {
  border-color: #d9ecff;
}

.bg-yellow-50 {
  background-color: #fdf6ec;
}

.border-yellow-200 {
  border-color: #faecd8;
}

.bg-green-50 {
  background-color: #f0f9eb;
}

.border-green-200 {
  border-color: #e1f5e9;
}

.bg-purple-50 {
  background-color: #faf5ff;
}

.border-purple-200 {
  border-color: #f3e9ff;
}

.bg-red-50 {
  background-color: #fef0f0;
}

.border-red-200 {
  border-color: #fde2e2;
}

.bg-indigo-50 {
  background-color: #edf2fc;
}

.border-indigo-200 {
  border-color: #d9e2f3;
}
</style>