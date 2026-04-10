<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">提现审核</p>
        </div>
        <div class="flex items-center h-50px">
          <el-form inline>
            <el-form-item class="mb-0 !mr-16px">
              <el-select v-model="queryFrom.status" placeholder="状态筛选" clearable style="width: 120px">
                <el-option label="全部" :value="undefined" />
                <el-option label="待审核" :value="0" />
                <el-option label="已通过" :value="1" />
                <el-option label="已拒绝" :value="2" />
              </el-select>
            </el-form-item>
            <el-form-item class="mb-0 !mr-0">
              <el-button type="primary" @click="getList">查询</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <el-table v-loading="loading" :data="tableData" :border="true" style="width: 100%; height: 100%">
          <el-table-column type="index" width="50" align="center" label="#" />
          <el-table-column prop="order_no" label="订单号" width="200" />
          <el-table-column prop="uid" label="用户UID" width="180" />
          <el-table-column prop="amount" label="提现金额" width="120" align="right">
            <template #default="{ row }">
              <span class="text-red-600 font-bold">¥{{ (row.amount / 100).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="real_name" label="真实姓名" width="100" />
          <el-table-column prop="bank_name" label="银行名称" width="120" />
          <el-table-column prop="bank_card" label="银行卡号" width="180" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.status === 0" type="warning">待审核</el-tag>
              <el-tag v-else-if="row.status === 1" type="success">已通过</el-tag>
              <el-tag v-else type="danger">已拒绝</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="用户备注" min-width="120" />
          <el-table-column prop="admin_remark" label="审核备注" min-width="120" />
          <el-table-column prop="created_at" label="申请时间" width="170" />
          <el-table-column prop="audited_at" label="审核时间" width="170" />
          <el-table-column label="操作" width="180" align="center" fixed="right">
            <template #default="{ row }">
              <template v-if="row.status === 0">
                <el-button type="success" size="small" @click="handleApprove(row)">通过</el-button>
                <el-button type="danger" size="small" @click="handleReject(row)">拒绝</el-button>
              </template>
              <template v-else>
                <span class="text-gray-400">已处理</span>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="bd-card-footer pl-12px pr-12px mb-12px flex items-center justify-between">
        <div></div>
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

    <!-- 审核弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <div v-if="currentRow" class="mb-16px">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="提现金额">
            <span class="text-red-600 font-bold">¥{{ (currentRow.amount / 100).toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="真实姓名">{{ currentRow.real_name }}</el-descriptions-item>
          <el-descriptions-item label="银行名称">{{ currentRow.bank_name }}</el-descriptions-item>
          <el-descriptions-item label="银行卡号">{{ currentRow.bank_card }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <el-form>
        <el-form-item label="审核备注">
          <el-input v-model="auditRemark" type="textarea" :rows="3" placeholder="请输入审核备注（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :type="dialogType === 'approve' ? 'success' : 'danger'" :loading="submitting" @click="confirmAudit">
          确认{{ dialogType === 'approve' ? '通过' : '拒绝' }}
        </el-button>
      </template>
    </el-dialog>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 提现审核
  isAffix: false
</route>

<script lang="ts" setup>
import { ElMessage } from 'element-plus';
import { getWithdrawList, approveWithdraw, rejectWithdraw } from '@/api/wallet';

const tableData = ref<any[]>([]);
const loading = ref(false);
const total = ref(0);

const queryFrom = reactive({
  status: undefined as number | undefined,
  page_size: 15,
  page: 1
});

const dialogVisible = ref(false);
const dialogTitle = ref('');
const dialogType = ref<'approve' | 'reject'>('approve');
const auditRemark = ref('');
const currentRow = ref<any>(null);
const submitting = ref(false);

const getList = async () => {
  loading.value = true;
  try {
    const res: any = await getWithdrawList(queryFrom);
    tableData.value = res || [];
    total.value = res?.length || 0;
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const onSizeChange = (size: number) => {
  queryFrom.page_size = size;
  getList();
};

const onCurrentChange = (current: number) => {
  queryFrom.page = current;
  getList();
};

const handleApprove = (row: any) => {
  currentRow.value = row;
  dialogType.value = 'approve';
  dialogTitle.value = '确认通过提现申请';
  auditRemark.value = '';
  dialogVisible.value = true;
};

const handleReject = (row: any) => {
  currentRow.value = row;
  dialogType.value = 'reject';
  dialogTitle.value = '确认拒绝提现申请';
  auditRemark.value = '';
  dialogVisible.value = true;
};

const confirmAudit = async () => {
  if (!currentRow.value) return;
  submitting.value = true;
  try {
    if (dialogType.value === 'approve') {
      await approveWithdraw(currentRow.value.id, auditRemark.value);
      ElMessage.success('提现审核通过，请尽快打款');
    } else {
      await rejectWithdraw(currentRow.value.id, auditRemark.value);
      ElMessage.success('提现已拒绝，金额已退回用户余额');
    }
    dialogVisible.value = false;
    getList();
  } catch (e: any) {
    ElMessage.error(e?.message || '操作失败');
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}
</style>

