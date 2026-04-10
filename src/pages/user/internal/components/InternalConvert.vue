<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { getUserList, updateUserCategory } from '@/api/user';
import { ElMessage, ElForm, ElInput, ElButton, ElDialog, ElTable, ElTableColumn, ElPagination, ElLoading } from 'element-plus';

const props = defineProps<{
  value: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:value', value: boolean): void;
  (e: 'success'): void;
}>();

const dialogVisible = ref(props.value);

// 监听value变化
watch(() => props.value, (newValue) => {
  dialogVisible.value = newValue;
});

// 监听dialogVisible变化
watch(dialogVisible, (newValue) => {
  emit('update:value', newValue);
});

// 搜索表单
const searchForm = reactive({
  keyword: ''
});

// 表格数据
const tableData = ref([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);

// 搜索用户
const searchUsers = () => {
  loading.value = true;
  getUserList({
    keyword: searchForm.keyword,
    page: currentPage.value,
    page_size: pageSize.value
  }).then((res: any) => {
    loading.value = false;
    tableData.value = res.list || [];
    total.value = res.count || 0;
  }).catch(err => {
    loading.value = false;
    ElMessage.error(err.message || '搜索失败');
  });
};

// 分页变化
const handleSizeChange = (size: number) => {
  pageSize.value = size;
  searchUsers();
};

const handleCurrentChange = (current: number) => {
  currentPage.value = current;
  searchUsers();
};

// 转换用户为内部用户
const convertToInternal = (user: any) => {
  ElLoading.service({
    lock: true,
    text: '正在转换...',
    background: 'rgba(0, 0, 0, 0.7)'
  });
  
  updateUserCategory({
    uid: user.uid,
    category: 'internal'
  }).then(() => {
    ElMessage({
      type: 'success',
      message: '转换成功'
    });
    emit('update:value', false);
    emit('success');
  }).catch(err => {
    ElMessage.error(err.message || '转换失败');
  }).finally(() => {
    ElLoading.service().close();
  });
};

// 取消
const onCancel = () => {
  emit('update:value', false);
  resetForm();
};

// 重置表单
const resetForm = () => {
  searchForm.keyword = '';
  tableData.value = [];
  total.value = 0;
  currentPage.value = 1;
  pageSize.value = 10;
};

// 监听对话框打开，自动搜索
watch(dialogVisible, (newValue) => {
  if (newValue) {
    searchUsers();
  }
});
</script>

<template>
  <ElDialog
    v-model="dialogVisible"
    title="添加已注册用户"
    width="800px"
    :close-on-click-modal="false"
    @close="onCancel"
  >
    <div style="margin-bottom: 20px">
      <ElForm :model="searchForm" label-width="80px" style="display: flex; align-items: center">
        <ElForm-item label="搜索关键词">
          <ElInput v-model="searchForm.keyword" placeholder="请输入用户名、手机号或ID" style="width: 200px" />
        </ElForm-item>
        <ElButton type="primary" @click="searchUsers" style="margin-left: 10px">搜索</ElButton>
      </ElForm>
    </div>
    
    <ElTable v-loading="loading" :data="tableData" style="width: 100%">
      <ElTable-column prop="uid" label="用户ID" width="180" />
      <ElTable-column prop="name" label="昵称" />
      <ElTable-column prop="username" label="用户名" />
      <ElTable-column prop="phone" label="手机号" />
      <ElTable-column prop="register_time" label="注册时间" width="180" />
      <ElTable-column prop="category" label="当前分类" width="120" />
      <ElTable-column label="操作" width="120" fixed="right">
        <template #default="scope">
          <ElButton 
            type="success" 
            size="small" 
            @click="convertToInternal(scope.row)"
            :disabled="scope.row.category === 'internal'"
          >
            {{ scope.row.category === 'internal' ? '已内部' : '转为内部' }}
          </ElButton>
        </template>
      </ElTable-column>
    </ElTable>
    
    <div style="margin-top: 20px; display: flex; justify-content: flex-end">
      <ElPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    
    <template #footer>
      <span class="dialog-footer">
        <ElButton @click="onCancel">取消</ElButton>
      </span>
    </template>
  </ElDialog>
</template>