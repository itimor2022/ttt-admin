<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">流水记录</p>
        </div>
        <div class="flex items-center h-50px">
          <el-button type="primary" @click="getList">刷新</el-button>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <el-table v-loading="loading" :data="tableData" :border="true" style="width: 100%; height: 100%">
          <el-table-column type="index" width="50" align="center" label="#" />
          <el-table-column prop="record_no" label="流水号" width="200" />
          <el-table-column prop="uid" label="用户UID" width="180" />
          <el-table-column prop="type_name" label="类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.type)">{{ row.type_name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="120" align="right">
            <template #default="{ row }">
              <span :class="isIncome(row.type) ? 'text-green-600' : 'text-red-600'" class="font-bold">
                {{ isIncome(row.type) ? '+' : '-' }}¥{{ (row.amount / 100).toFixed(2) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="balance_before" label="变动前余额" width="120" align="right">
            <template #default="{ row }">
              ¥{{ (row.balance_before / 100).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="balance_after" label="变动后余额" width="120" align="right">
            <template #default="{ row }">
              ¥{{ (row.balance_after / 100).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="150" />
          <el-table-column prop="related_uid" label="关联用户" width="180" />
          <el-table-column prop="created_at" label="创建时间" width="170" />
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
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 流水记录
  isAffix: false
</route>

<script lang="ts" setup>
import { getRecords } from '@/api/wallet';

const tableData = ref<any[]>([]);
const loading = ref(false);
const total = ref(0);

const queryFrom = reactive({
  page_size: 15,
  page: 1
});

// 流水类型
const RecordTypes = {
  RECHARGE: 1,        // 充值
  WITHDRAW: 2,        // 提现
  TRANSFER_IN: 3,     // 转账收入
  TRANSFER_OUT: 4,    // 转账支出
  RED_PACKET_OUT: 5,  // 红包发出
  RED_PACKET_IN: 6,   // 红包收入
  RED_PACKET_REFUND: 7, // 红包退回
  INTEREST: 8,         // 利息收益
  TRANSFER_REFUND: 9   // 转账退回
};

const isIncome = (type: number) => {
  return [RecordTypes.RECHARGE, RecordTypes.TRANSFER_IN, RecordTypes.RED_PACKET_IN, RecordTypes.RED_PACKET_REFUND, RecordTypes.TRANSFER_REFUND, RecordTypes.INTEREST].includes(type);
};

const getTypeTagType = (type: number) => {
  if (isIncome(type)) {
    return 'success';
  }
  return 'danger';
};

const getList = async () => {
  loading.value = true;
  try {
    const res: any = await getRecords(queryFrom);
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

onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}
</style>

