<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">红包记录</p>
        </div>
        <div class="flex items-center h-50px">
          <el-form inline>
            <el-form-item class="mb-0 !mr-16px">
              <el-input v-model="queryFrom.uid" placeholder="发送者UID" clearable style="width: 180px" />
            </el-form-item>
            <el-form-item class="mb-0 !mr-16px">
              <el-select v-model="queryFrom.status" placeholder="状态筛选" clearable style="width: 130px">
                <el-option label="全部" :value="undefined" />
                <el-option label="进行中" :value="0" />
                <el-option label="已抢完" :value="1" />
                <el-option label="已过期退回" :value="2" />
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
          <el-table-column prop="packet_no" label="红包编号" width="200" />
          <el-table-column prop="uid" label="发送者UID" width="180" />
          <el-table-column prop="type_name" label="类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.type === 2 ? 'warning' : 'info'">{{ row.type_name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="total_amount" label="总金额" width="100" align="right">
            <template #default="{ row }">
              <span class="text-red-600 font-bold">¥{{ (row.total_amount / 100).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="领取进度" width="120" align="center">
            <template #default="{ row }">
              <el-progress 
                :percentage="Math.round((row.total_count - row.remain_count) / row.total_count * 100)" 
                :stroke-width="8"
                :show-text="false"
              />
              <span class="text-xs text-gray-500">
                {{ row.total_count - row.remain_count }}/{{ row.total_count }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="remain_amount" label="剩余金额" width="100" align="right">
            <template #default="{ row }">
              ¥{{ (row.remain_amount / 100).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="祝福语" min-width="150" />
          <el-table-column prop="status_name" label="状态" width="110" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.status === 0" type="success">进行中</el-tag>
              <el-tag v-else-if="row.status === 1" type="info">已抢完</el-tag>
              <el-tag v-else type="warning">已过期退回</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="expire_time" label="过期时间" width="170" />
          <el-table-column prop="created_at" label="发送时间" width="170" />
          <el-table-column label="操作" width="160" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" link @click="showDetail(row)">详情</el-button>
              <el-button v-if="row.status === 0 && row.remain_amount > 0" type="danger" size="small" link @click="handleRefund(row)">
                退回
              </el-button>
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

    <!-- 红包详情弹窗 -->
    <el-dialog v-model="detailVisible" title="红包详情" width="700px">
      <template v-if="currentDetail">
        <el-descriptions :column="2" border class="mb-16px">
          <el-descriptions-item label="红包编号">{{ currentDetail.packet_no }}</el-descriptions-item>
          <el-descriptions-item label="发送者UID">{{ currentDetail.uid }}</el-descriptions-item>
          <el-descriptions-item label="红包类型">
            <el-tag :type="currentDetail.type === 2 ? 'warning' : 'info'">{{ currentDetail.type_name }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag v-if="currentDetail.status === 0" type="success">进行中</el-tag>
            <el-tag v-else-if="currentDetail.status === 1" type="info">已抢完</el-tag>
            <el-tag v-else type="warning">已过期退回</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="总金额">
            <span class="text-red-600 font-bold">¥{{ (currentDetail.total_amount / 100).toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="红包个数">{{ currentDetail.total_count }} 个</el-descriptions-item>
          <el-descriptions-item label="已领取金额">
            ¥{{ ((currentDetail.total_amount - currentDetail.remain_amount) / 100).toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="已领取个数">
            {{ currentDetail.total_count - currentDetail.remain_count }} 个
          </el-descriptions-item>
          <el-descriptions-item label="祝福语" :span="2">{{ currentDetail.remark }}</el-descriptions-item>
          <el-descriptions-item label="发送时间">{{ currentDetail.created_at }}</el-descriptions-item>
          <el-descriptions-item label="过期时间">{{ currentDetail.expire_time }}</el-descriptions-item>
        </el-descriptions>

        <div class="font-600 mb-8px">领取记录</div>
        <el-table :data="currentDetail.records || []" :border="true" max-height="300">
          <el-table-column type="index" width="50" align="center" label="#" />
          <el-table-column prop="uid" label="领取者UID" />
          <el-table-column prop="amount" label="领取金额" width="120" align="right">
            <template #default="{ row }">
              <span class="text-red-600">¥{{ (row.amount / 100).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="is_best" label="手气最佳" width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.is_best" type="warning" size="small">🏆 最佳</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="created_at" label="领取时间" width="170" />
        </el-table>
      </template>
    </el-dialog>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 红包记录
  isAffix: false
</route>

<script lang="ts" setup>
import { ElMessage, ElMessageBox } from 'element-plus';
import { getRedPacketList, getRedPacketDetail, refundRedPacket } from '@/api/wallet';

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
    const res: any = await getRedPacketList(queryFrom);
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
    const res: any = await getRedPacketDetail(row.packet_no);
    currentDetail.value = res;
    detailVisible.value = true;
  } catch (e: any) {
    ElMessage.error(e?.message || '获取详情失败');
  }
};

const handleRefund = (row: any) => {
  ElMessageBox.confirm(
    `确定要手动退回这个红包吗？剩余金额 ¥${(row.remain_amount / 100).toFixed(2)} 将退回给发送者。`,
    '确认退回',
    {
      confirmButtonText: '确认退回',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await refundRedPacket(row.packet_no);
      ElMessage.success('红包已退回');
      getList();
    } catch (e: any) {
      ElMessage.error(e?.message || '退回失败');
    }
  }).catch(() => {});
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

