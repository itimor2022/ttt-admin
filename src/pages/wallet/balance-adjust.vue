<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">调整用户钱包余额</p>
        </div>
      </div>
      <div class="flex-1 overflow-auto p-12px">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
          <el-form-item label="用户UID" prop="uid">
            <el-input v-model="form.uid" placeholder="请输入用户UID" clearable />
          </el-form-item>
          <el-form-item label="调整金额(元)" prop="amount">
            <el-input-number 
              v-model="form.amount" 
              :min="-9999999999" 
              :max="9999999999" 
              :step="0.01" 
              :precision="2"
              placeholder="正数增加，负数减少"
            />
          </el-form-item>
          <el-form-item label="调整备注" prop="remark">
            <el-input 
              v-model="form.remark" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入调整备注" 
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submitForm">提交调整</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-form>
        
        <div v-if="result" class="mt-16px">
          <el-card>
            <template #header>
              <div class="font-600">调整结果</div>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="用户UID">{{ result.uid }}</el-descriptions-item>
              <el-descriptions-item label="调整金额(元)">{{ (result.amount / 100).toFixed(2) }}</el-descriptions-item>
              <el-descriptions-item label="调整前余额(元)">{{ (result.old_balance / 100).toFixed(2) }}</el-descriptions-item>
              <el-descriptions-item label="调整后余额(元)">{{ (result.new_balance / 100).toFixed(2) }}</el-descriptions-item>
              <el-descriptions-item label="调整备注">{{ result.remark }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </div>
      </div>
    </div>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 调整用户钱包余额
  isAffix: false
</route>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { adjustUserBalance } from '@/api/wallet';

const formRef = ref();
const result = ref(null);

const form = reactive({
  uid: '',
  amount: 0,
  remark: ''
});

// 从URL参数中获取UID
onMounted(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const uid = urlParams.get('uid');
  if (uid) {
    form.uid = uid;
  }
});

const rules = {
  uid: [
    { required: true, message: '请输入用户UID', trigger: 'blur' }
  ],
  amount: [
    { 
      validator: (rule, value, callback) => {
        if (value === 0) {
          callback(new Error('调整金额不能为0'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ],
  remark: [
    { required: true, message: '请输入调整备注', trigger: 'blur' }
  ]
};

const submitForm = async () => {
  if (!formRef.value) return;
  
  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      try {
        // 转换金额为分
        const amountInCents = Math.round(form.amount * 100);
        
        const res = await adjustUserBalance({
          uid: form.uid,
          amount: amountInCents,
          remark: form.remark
        });
        
        result.value = res;
        ElMessage.success('余额调整成功');
      } catch (error: any) {
        ElMessage.error(error?.message || '余额调整失败');
      }
    } else {
      console.log('验证失败:', fields);
    }
  });
};

const resetForm = () => {
  if (!formRef.value) return;
  formRef.value.resetFields();
  result.value = null;
};
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}

.mt-16px {
  margin-top: 16px;
}

.font-600 {
  font-weight: 600;
}
</style>
