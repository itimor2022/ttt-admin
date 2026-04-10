<template>
  <bd-page class="flex-col">
    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">用户标签设置</p>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <div class="p-12px">
          <el-form :model="userForm" :rules="userFormRules" ref="userFormRef" label-width="120px">
            <el-form-item label="用户分类" prop="category">
              <el-radio-group v-model="userForm.category">
                <el-radio label="normal">普通用户</el-radio>
                <el-radio label="internal">内部用户</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitting" @click="updateUserSettings">保存设置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 用户标签设置
  isAffix: false
</route>

<script lang="ts" setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { updateUserCategory as updateUserCategoryApi } from '@/api/user';
import { useUserStore } from '@/stores/modules/user';

const userStore = useUserStore();
const submitting = ref(false);

// 表单数据
const userForm = reactive({
  category: 'normal'
});

// 表单验证规则
const userFormRules = {
  category: [
    { required: true, message: '请选择用户分类', trigger: 'change' }
  ]
};

// 表单引用
const userFormRef = ref();

// 更新用户设置
const updateUserSettings = async () => {
  if (!userFormRef.value) return;
  
  await userFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      submitting.value = true;
      try {
        // 从用户存储获取用户信息
        let uid = userStore.userInfo.uid || '';
        
        // 如果用户存储中没有uid，尝试从localStorage获取
        if (!uid) {
          const userInfoStr = localStorage.getItem('userInfo');
          if (userInfoStr) {
            try {
              const userInfo = JSON.parse(userInfoStr);
              uid = userInfo.uid || '';
            } catch (e) {
              console.error('解析用户信息失败:', e);
            }
          }
        }
        
        // 检查uid是否为空
        if (!uid) {
          ElMessage.error('用户信息缺失，请重新登录');
          submitting.value = false;
          return;
        }
        
        // 调用API更新用户分类
        await updateUserCategoryApi({ 
          UID: uid,
          category: userForm.category 
        });
        
        ElMessage.success('设置更新成功');
      } catch (error: any) {
        console.error('更新用户分类失败:', error);
        if (error.msg) {
          ElMessage.error(error.msg);
        } else if (error.response && error.response.data && error.response.data.msg) {
          ElMessage.error(error.response.data.msg);
        } else {
          ElMessage.error('设置更新失败');
        }
      } finally {
        submitting.value = false;
      }
    }
  });
};
</script>

<style lang="scss" scoped>
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}

.grid {
  display: grid;
}

.grid-cols-2 {
  grid-template-columns: repeat(2, 1fr);
}

.gap-8px {
  gap: 8px;
}

.mt-12px {
  margin-top: 12px;
}

.p-12px {
  padding: 12px;
}

.bg-gray-50 {
  background-color: #f9fafb;
}

.rounded {
  border-radius: 4px;
}

.font-600 {
  font-weight: 600;
}

.mb-8px {
  margin-bottom: 8px;
}

.text-gray-500 {
  color: #606266;
}
</style>