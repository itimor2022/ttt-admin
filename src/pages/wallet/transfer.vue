<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">转账记录</p>
        </div>
        <div class="flex items-center h-50px">
          <el-form inline>
            <el-form-item class="mb-0 !mr-16px">
              <el-input v-model="queryFrom.uid" placeholder="转出者UID" clearable style="width: 180px" />
            </el-form-item>
            <el-form-item class="mb-0 !mr-16px">
              <el-select v-model="queryFrom.status" placeholder="状态筛选" clearable style="width: 130px">
                <el-option label="全部" :value="undefined" />
                <el-option label="待领取" :value="0" />
                <el-option label="已领取" :value="1" />
                <el-option label="已退回" :value="2" />
                <el-option label="已过期退回" :value="3" />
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
          <el-table-column prop="transfer_no" label="转账编号" width="200" />
          <el-table-column prop="from_uid" label="转出者UID" width="180" />
          <el-table-column prop="to_uid" label="接收者UID" width="180" />
          <el-table-column prop="amount" label="转账金额" width="120" align="right">
            <template #default="{ row }">
              <span class="text-orange-600 font-bold">¥{{ (row.amount / 100).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="150" />
          <el-table-column prop="status_name" label="状态" width="110" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.status === 0" type="warning">待领取</el-tag>
              <el-tag v-else-if="row.status === 1" type="success">已领取</el-tag>
              <el-tag v-else-if="row.status === 2" type="info">已退回</el-tag>
              <el-tag v-else type="danger">已过期退回</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="expire_time" label="过期时间" width="170" />
          <el-table-column prop="received_at" label="处理时间" width="170">
            <template #default="{ row }">
              {{ row.received_at || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="created_at" label="转账时间" width="170" />
          <el-table-column label="操作" width="80" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" link @click="showDetail(row)">详情</el-button>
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

    <!-- 转账详情弹窗 -->
    <el-dialog v-model="detailVisible" title="转账详情" width="500px">
      <template v-if="currentDetail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="转账编号" :span="2">{{ currentDetail.transfer_no }}</el-descriptions-item>
          <el-descriptions-item label="转出者UID">{{ currentDetail.from_uid }}</el-descriptions-item>
          <el-descriptions-item label="接收者UID">{{ currentDetail.to_uid }}</el-descriptions-item>
          <el-descriptions-item label="转账金额">
            <span class="text-orange-600 font-bold">¥{{ (currentDetail.amount / 100).toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag v-if="currentDetail.status === 0" type="warning">待领取</el-tag>
            <el-tag v-else-if="currentDetail.status === 1" type="success">已领取</el-tag>
            <el-tag v-else-if="currentDetail.status === 2" type="info">已退回</el-tag>
            <el-tag v-else type="danger">已过期退回</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentDetail.remark || '-' }}</el-descriptions-item>
          <el-descriptions-item label="转账时间">{{ currentDetail.created_at }}</el-descriptions-item>
          <el-descriptions-item label="过期时间">{{ currentDetail.expire_time }}</el-descriptions-item>
          <el-descriptions-item label="处理时间" :span="2">{{ currentDetail.received_at || '-' }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </el-dialog>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 转账记录
  isAffix: false
</route>

<script lang="ts" setup>
import { ElMessage } from 'element-plus';
import { getTransferList, getTransferDetail } from '@/api/wallet';

const tableData = ref<any[]>([]);
const loading = ref(false);
const total = ref(0);

const queryFrom = reactive({
  status: undefined as number | undefined,
  uid: '',
  page_size: 15,
  page: 1
});

const detailVisible = ref(false);
const currentDetail = ref<any>(null);

const getList = async () => {
  loading.value = true;
  try {
    const res: any = await getTransferList(queryFrom);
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

const showDetail = async (row: any) => {
  try {
    const res: any = await getTransferDetail(row.transfer_no);
    currentDetail.value = res;
    detailVisible.value = true;
  } catch (e: any) {
    ElMessage.error(e?.message || '获取详情失败');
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

