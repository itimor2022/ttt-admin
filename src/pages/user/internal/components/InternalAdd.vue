<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { internalAdd } from '@/api/user';
import { ElMessage, ElForm, ElFormItem, ElInput, ElButton, ElDialog, ElSelect, ElOption } from 'element-plus';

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

const form = reactive({
  phone: '',
  zone: '+86',
  name: '',
  password: ''
});

const formRef = ref();

const onSubmit = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      internalAdd(form)
        .then(() => {
          ElMessage({
            type: 'success',
            message: '添加成功'
          });
          emit('update:value', false);
          emit('success');
          resetForm();
        })
        .catch(err => {
          ElMessage.error(err.message || '添加失败');
        });
    } else {
      return false;
    }
  });
};

const resetForm = () => {
  form.phone = '';
  form.zone = '+86';
  form.name = '';
  form.password = '';
  formRef.value?.resetFields();
};

const onCancel = () => {
  emit('update:value', false);
  resetForm();
};
</script>

<template>
  <ElDialog
    v-model="dialogVisible"
    title="新增内部用户"
    width="500px"
    :close-on-click-modal="false"
    @close="onCancel"
  >
    <ElForm
      ref="formRef"
      :model="form"
      label-width="100px"
      style="margin-top: 20px"
    >
      <ElFormItem label="手机号" prop="phone" :rules="[{ required: true, message: '请输入手机号', trigger: 'blur' }]">
        <ElInput v-model="form.phone" placeholder="请输入手机号" />
      </ElFormItem>
      <ElFormItem label="区号" prop="zone" :rules="[{ required: true, message: '请选择区号', trigger: 'blur' }]">
        <ElSelect v-model="form.zone" placeholder="请选择区号">
          <ElOption label="+86" value="+86" />
          <ElOption label="+1" value="+1" />
          <ElOption label="+852" value="+852" />
          <ElOption label="+853" value="+853" />
          <ElOption label="+886" value="+886" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="昵称" prop="name" :rules="[{ required: true, message: '请输入昵称', trigger: 'blur' }]">
        <ElInput v-model="form.name" placeholder="请输入昵称" />
      </ElFormItem>
      <ElFormItem label="密码" prop="password" :rules="[{ required: true, message: '请输入密码', trigger: 'blur' }]">
        <ElInput v-model="form.password" placeholder="请输入密码" type="password" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <span class="dialog-footer">
        <ElButton @click="onCancel">取消</ElButton>
        <ElButton type="primary" @click="onSubmit">确定</ElButton>
      </span>
    </template>
  </ElDialog>
</template>
