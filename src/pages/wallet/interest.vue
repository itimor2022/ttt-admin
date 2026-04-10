<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">钱包利息设置</p>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <div class="max-w-2xl mx-auto p-12px">
          <el-card class="w-full">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">利率设置</span>
              </div>
            </template>
            <el-form :model="interestForm" :rules="rules" ref="interestFormRef" label-width="120px">
              <el-form-item label="年化利率" prop="interest_rate">
                <div class="flex items-center">
                  <el-input-number 
                    v-model="interestForm.interest_rate" 
                    :min="0" 
                    :max="100" 
                    :step="0.01" 
                    :precision="2" 
                    style="width: 200px" 
                  />
                  <span class="ml-8px text-gray-500">%</span>
                </div>
                <div class="mt-4px text-gray-400 text-sm">
                  请设置钱包余额的年化利率，系统将根据此利率自动计算每日利息
                </div>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="submitting" @click="submitForm">保存设置</el-button>
                <el-button @click="resetForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>
          
          <el-card class="w-full mt-12px">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="font-600">当前设置</span>
              </div>
            </template>
            <div v-if="loading" class="flex items-center justify-center py-20px">
              <el-spinner size="30" />
            </div>
            <div v-else class="space-y-8px">
              <div class="flex justify-between items-center">
                <span class="text-gray-600">当前年化利率：</span>
                <span class="font-600 text-blue-600">{{ interestForm.interest_rate }}%</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600">每日利率：</span>
                <span class="font-600">{{ dailyRate }}%</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600">每万元每日利息：</span>
                <span class="font-600 text-green-600">¥{{ interestPerTenThousand }}</span>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 钱包利息设置
  isAffix: false
</route>

<script lang="ts" setup>
import { computed, ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getInterestRate, setInterestRate } from '@/api/wallet';

const loading = ref(true);
const submitting = ref(false);
const currentInterestRate = ref(0);
const interestFormRef = ref();

const interestForm = reactive({
  interest_rate: 0
});

const rules = {
  interest_rate: [
    {
      required: true,
      message: '请输入年化利率',
      trigger: 'blur'
    },
    {
      type: 'number',
      min: 0,
      message: '年化利率不能为负数',
      trigger: 'blur'
    }
  ]
};

// 计算每日利率
const dailyRate = computed(() => {
  return (interestForm.interest_rate / 365).toFixed(6);
});

// 计算每万元每日利息
const interestPerTenThousand = computed(() => {
  return ((10000 * interestForm.interest_rate) / 365 / 100).toFixed(2);
});

const getCurrentInterestRate = async () => {
  loading.value = true;
  try {
    const res = await getInterestRate();
    currentInterestRate.value = res.interest_rate;
    interestForm.interest_rate = res.interest_rate;
  } catch (e: any) {
    const errorMsg = e?.message || '获取利率设置失败';
    ElMessage.error(errorMsg);
    // 如果是网络错误或服务器错误，使用默认值
    if (!e?.message) {
      interestForm.interest_rate = 0.05;
      currentInterestRate.value = 0.05;
    }
  } finally {
    loading.value = false;
  }
};

const submitForm = async () => {
  if (!interestFormRef.value) return;
  
  await interestFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      submitting.value = true;
      try {
        await setInterestRate(interestForm.interest_rate);
        ElMessage.success('利率设置成功');
        // 重新获取最新设置
        await getCurrentInterestRate();
      } catch (e: any) {
        const errorMsg = e?.message || '设置失败';
        ElMessage.error(errorMsg);
      } finally {
        submitting.value = false;
      }
    }
  });
};

const resetForm = () => {
  if (!interestFormRef.value) return;
  interestFormRef.value.resetFields();
  interestForm.interest_rate = currentInterestRate.value;
};

onMounted(() => {
  getCurrentInterestRate();
});
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}

.max-w-2xl {
  max-width: 500px;
}

.mx-auto {
  margin-left: auto;
  margin-right: auto;
}

.space-y-8px {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.space-y-12px {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.font-600 {
  font-weight: 600;
}

.mt-4px {
  margin-top: 4px;
}

.text-sm {
  font-size: 14px;
}

.text-gray-400 {
  color: #909399;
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

.py-20px {
  padding-top: 20px;
  padding-bottom: 20px;
}

.ml-8px {
  margin-left: 8px;
}
</style>