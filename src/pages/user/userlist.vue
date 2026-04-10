<template>
  <bd-page class="flex-col">
    <!-- 布局 -->

    <div class="flex-1 el-card border-none flex-col box-border overflow-hidden">
      <div class="h-50px pl-12px pr-12px box-border flex items-center justify-between bd-title">
        <div class="bd-title-left">
          <p class="m-0 font-600">用户列表</p>
        </div>
        <div class="flex items-center h-50px">
          <el-form inline>
            <el-form-item class="mb-0 !mr-16px">
              <el-input v-model="queryFrom.keyword" placeholder="uid/手机号/用户名" clearable />
            </el-form-item>
            <el-form-item class="mb-0 !mr-0">
              <el-button type="primary" @click="getUserList">查询</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="flex-1 overflow-hidden p-12px">
        <el-table v-loading="loadTable" :data="tableData" :border="true" style="width: 100%; height: 100%">
          <el-table-column type="index" :width="42" :align="'center'" :fixed="'left'">
            <template #header>
              <i-bd-setting class="cursor-pointer" size="16" />
            </template>
          </el-table-column>
          <el-table-column v-for="item in column" v-bind="item" :key="item.prop">
            <template #default="scope">
              <template v-if="item.render">
                <component :is="item.render" :row="scope.row"> </component>
              </template>
              <template v-else-if="item.formatter">
                <slot :name="item.prop" :row="scope.row">{{ item.formatter(scope.row) }}</slot>
              </template>
              <template v-else-if="item.prop">
                <slot :name="item.prop" :row="scope.row">{{ scope.row[item.prop!] }}</slot>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="bd-card-footer pl-12px pr-12px mb-12px flex items-center justify-between">
        <div></div>
        <el-pagination v-model:current-page="queryFrom.page_index" v-model:page-size="queryFrom.page_size"
          :page-sizes="[15, 20, 30, 50, 100]" :background="true" layout="total, sizes, prev, pager, next, jumper"
          :total="total" @size-change="onSizeChange" @current-change="onCurrentChange" />
      </div>
    </div>
    <!-- 发消息 -->
    <bd-send-msg v-model:value="sendValue" v-bind="sendInfo" />
    <!-- 查看设备 -->
    <Devices v-model:value="devicesValue" :uid="devicesUid" />

    <!-- 钱包认证设置 -->
    <el-dialog v-model="walletAuthVisible" :title="`钱包认证设置 - ${currentUser?.name || ''}`" width="500px"
      :close-on-click-modal="false">
      <el-form :model="walletAuthForm" label-width="120px">
        <el-form-item label="认证状态">
          <el-radio-group v-model="walletAuthForm.real_name_status">
            <el-radio :label="1">未认证</el-radio>
            <el-radio :label="2">已认证</el-radio>
            <el-radio :label="3">认证失败</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="真实姓名" v-if="walletAuthForm.real_name_status === 2">
          <el-input v-model="walletAuthForm.real_name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="身份证号" v-if="walletAuthForm.real_name_status === 2">
          <el-input v-model="walletAuthForm.id_card" placeholder="请输入身份证号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="walletAuthVisible = false">取消</el-button>
          <el-button type="primary" @click="saveWalletAuthSetting">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 置顶设置 -->
    <el-dialog v-model="topSettingVisible" :title="`置顶设置 - ${currentUser?.name || ''}`" width="500px"
      :close-on-click-modal="false">
      <el-form :model="topSettingForm" label-width="120px">
        <el-form-item label="置顶状态">
          <el-radio-group v-model="topSettingForm.is_top">
            <el-radio :label="1">置顶</el-radio>
            <el-radio :label="0">取消置顶</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="置顶优先级" v-if="topSettingForm.is_top === 1">
          <el-input v-model.number="topSettingForm.top_priority" placeholder="请输入优先级，数字越大优先级越高" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="topSettingVisible = false">取消</el-button>
          <el-button type="primary" @click="saveTopSetting">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 官方标识设置 -->
    <el-dialog v-model="officialSettingVisible" :title="`官方标识设置 - ${currentUser?.name || ''}`" width="500px"
      :close-on-click-modal="false">
      <el-form :model="officialSettingForm" label-width="120px">
        <el-form-item label="官方标识">
          <el-radio-group v-model="officialSettingForm.is_official">
            <el-radio :label="1">开启</el-radio>
            <el-radio :label="0">关闭</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="officialSettingVisible = false">取消</el-button>
          <el-button type="primary" @click="saveOfficialSetting">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </bd-page>
</template>

<route lang="yaml">
meta:
  title: 用户列表
  isAffix: false
</route>

<script lang="tsx" setup>
import { useRouter } from 'vue-router';
import { ElButton, ElSpace, ElAvatar, ElDropdown, ElDropdownMenu, ElDropdownItem, ElMessage, ElMessageBox } from 'element-plus';
import Devices from '@/pages/message/components/Devices.vue';
import { useUserStore } from '@/stores/modules/user';
import { BU_DOU_CONFIG } from '@/config';
// API 接口
import { userListGet, userLiftbanPut, updateUserTopSetting, updateUserCategory, getUserTopSetting, userPwdForget } from '@/api/user';
import { updateRealNameStatus } from '@/api/wallet';

const router = useRouter();
const userStore = useUserStore();
/**
 * 表格
 */
const column = reactive([
  {
    prop: 'name',
    label: '昵称',
    fixed: 'left',
    width: 140
  },
  {
    prop: 'phone',
    label: '手机号',
    fixed: 'left',
    width: 120
  },
  {
    prop: 'username',
    label: '用户',
    width: 120
  },
  {
    prop: 'avatar',
    label: '头像',
    align: 'center',
    width: 80,
    render: (scope: any) => {
      let img_url = '';
      if (scope.row['uid']) {
        img_url = `${BU_DOU_CONFIG.APP_URL}users/${scope.row['uid']}/avatar`;
      }
      return (
        <ElAvatar src={img_url} size={54}>
          {scope.row['name']}
        </ElAvatar>
      );
    }
  },
  {
    prop: 'uid',
    label: '用户ID',
    minWidth: 300
  },
  {
    prop: 'status',
    label: '用户状态',
    width: 86,
    formatter(row: any) {
      return row.status === 1 ? '正常' : '封禁';
    }
  },
  {
    prop: 'short_no',
    label: '悟空号',
    width: 180
  },
  {
    prop: 'sex',
    label: '性别',
    width: 60,
    formatter(row: any) {
      return row.sex === 1 ? '男' : '女';
    }
  },
  {
    prop: 'register_time',
    label: '注册时间',
    width: 170
  },
  {
    prop: 'device_name',
    label: '登录设备',
    width: 140
  },
  {
    prop: 'device_model',
    label: '登录设备型号',
    width: 140
  },
  {
    prop: 'online',
    label: '在线状态',
    width: 90,
    formatter(row: any) {
      return row.online === 1 ? '在线' : '离线';
    }
  },
  {
    prop: 'last_online_time',
    label: '最后离线时间',
    width: 150
  },
  {
    prop: 'category',
    label: '用户分类',
    width: 120,
    formatter(row: any) {
      if (row.category === 'official') {
        return '官方用户';
      } else if (row.category === 'admin') {
        return '管理员';
      } else if (row.role === 'admin' || row.role === 'superAdmin') {
        return '管理员';
      } else {
        return '';
      }
    }
  },
  {
    prop: 'operation',
    label: '操作',
    align: 'center',
    fixed: 'right',
    width: 180,
    render: (scope: any) => {
      return (
        <ElSpace>
          <ElButton type="primary" onClick={() => onSand(scope.row)}>
            发消息
          </ElButton>
          <ElDropdown
            v-slots={{
              default: () => <ElButton class={'bu-button'}>更多</ElButton>,
              dropdown: () => {
                return (
                  <ElDropdownMenu>
                    <ElDropdownItem onClick={() => onChangePwd(scope.row)}>
                      <i-bd-key class={'mr-4px'} />
                      修改密码
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onFriends(scope.row)}>
                      <i-bd-every-user class={'mr-4px'} />
                      好友列表
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onUseBlackList(scope.row)}>
                      <i-bd-personal-privacy class={'mr-4px'} />
                      黑名单列表
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onUseLiftban(scope.row)}>
                      <i-bd-info class={'mr-4px'} />
                      {scope.row.status === 1 ? '封禁' : '解禁'}
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onDevices(scope.row)}>
                      <i-bd-devices class={'mr-4px'} />
                      查看设备
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onLabelSetting(scope.row)}>
                      <i-bd-tags class={'mr-4px'} />
                      标签设置
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onWalletAuthSetting(scope.row)}>
                      <i-bd-credit-card class={'mr-4px'} />
                      钱包认证设置
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onTopSetting(scope.row)}>
                      <i-bd-arrow-up class={'mr-4px'} />
                      置顶设置
                    </ElDropdownItem>
                    <ElDropdownItem onClick={() => onOfficialSetting(scope.row)}>
                      <i-bd-trophy class={'mr-4px'} />
                      官方标识设置
                    </ElDropdownItem>
                  </ElDropdownMenu>
                );
              }
            }}
          />
        </ElSpace>
      );
    }
  }
]);
const tableData = ref<any[]>([]);
const loadTable = ref<boolean>(false);
// 分页
const total = ref(0);

// 查询
const queryFrom = reactive({
  keyword: '',
  page_size: 15,
  page_index: 1
});

const getUserList = () => {
  loadTable.value = true;
  userListGet(queryFrom).then((res: any) => {
    loadTable.value = false;
    tableData.value = res.list;
    total.value = res.count;
  });
};

// 分页page-size
const onSizeChange = (size: number) => {
  queryFrom.page_size = size;
  getUserList();
};

// 分页page-size
const onCurrentChange = (current: number) => {
  queryFrom.page_index = current;
  getUserList();
};

// 发送信息
const sendValue = ref<boolean>(false);
const sendInfo = ref({
  receivederChannelType: 1,
  receiveder: '',
  receivederName: '',
  sender: '',
  senderName: ''
});
const onSand = (item: any) => {
  sendValue.value = true;
  sendInfo.value = {
    receivederChannelType: 1,
    receiveder: item.uid,
    receivederName: item.name,
    sender: userStore.userInfo.uid,
    senderName: userStore.userInfo.name
  };
};

// 好友列表
const onFriends = (item: any) => {
  router.push({
    path: '/user/friends',
    query: {
      uid: item.uid,
      name: item.name
    }
  });
};

// 黑名单列表
const onUseBlackList = (item: any) => {
  router.push({
    path: '/user/userblacklist',
    query: {
      uid: item.uid,
      name: item.name
    }
  });
};

// 修改密码
const onChangePwd = (item: any) => {
  const text = '修改密码';

  ElMessageBox.prompt(`请输入 ${item.name} 的新密码`, text, {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    closeOnClickModal: false,
    type: 'warning',
    inputValue: '123456',
    inputValidator: (value) => {
      if (!value.trim()) return '密码不能为空'
      return true
    }
  })
    .then(({ value }) => {  // ✅ 从这里取输入的值
      const fromResetPwd = {
        zone: item.username.substring(0, 4),
        phone: item.username.substring(4),
        code: "888888",
        pwd: value  // ✅ 使用用户输入的密码
      };

      userPwdForget(fromResetPwd)
        .then((_res: any) => {
          getUserList();
          ElMessage.success(`${text}成功！`);
        })
        .catch(err => {
          if (err.status == 400) {
            ElMessage.error(err.msg);
          }
        });
    })
    .catch(() => {
      ElMessage.info('取消成功！');
    });
};

// 用户封禁/解封操作
const onUseLiftban = (item: any) => {
  const text = item.status == 1 ? '封禁' : '解禁';
  ElMessageBox.confirm(`确定要${text}用户${item.name} 吗`, `${text}用户`, {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    closeOnClickModal: false,
    type: 'warning'
  })
    .then(() => {
      const fromLiftban = {
        uid: item.uid,
        status: item.status == 1 ? 0 : 1
      };
      userLiftbanPut(fromLiftban)
        .then((_res: any) => {
          getUserList();
          ElMessage({
            type: 'success',
            message: `${text}用户成功！`
          });
        })
        .catch(err => {
          if (err.status == 400) {
            ElMessage.error(err.msg);
          }
        });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消成功！'
      });
    });
};

// 查看设备
const devicesValue = ref(false);
const devicesUid = ref('');

const onDevices = (item: any) => {
  devicesUid.value = item.uid;
  devicesValue.value = true;
};

// 标签设置
const onLabelSetting = (item: any) => {
  router.push({
    path: '/user/label-setting',
    query: {
      uid: item.uid,
      name: item.name
    }
  });
};

// 钱包认证设置
const walletAuthVisible = ref<boolean>(false);
const currentUser = ref<any>(null);
const walletAuthForm = reactive({
  real_name_status: 1,
  real_name: '',
  id_card: ''
});

const onWalletAuthSetting = (item: any) => {
  currentUser.value = item;
  // 初始化表单数据 - 使用当前用户的实际认证状态
  walletAuthForm.real_name_status = item.real_name_status || 1; // 默认未认证
  walletAuthForm.real_name = item.real_name || '';
  walletAuthForm.id_card = item.id_card || '';
  // 打开模态框
  walletAuthVisible.value = true;
};

const saveWalletAuthSetting = () => {
  if (!currentUser.value) return;

  console.log('钱包认证设置请求数据:', {
    uid: currentUser.value.uid,
    real_name_status: walletAuthForm.real_name_status,
    real_name: walletAuthForm.real_name,
    id_card: walletAuthForm.id_card
  });

  updateRealNameStatus({
    uid: currentUser.value.uid,
    real_name_status: walletAuthForm.real_name_status,
    real_name: walletAuthForm.real_name,
    id_card: walletAuthForm.id_card
  }).then((res: any) => {
    console.log('钱包认证设置响应:', res);
    ElMessage.success('钱包认证状态调整成功');
    walletAuthVisible.value = false;
  }).catch((err: any) => {
    console.error('钱包认证设置错误:', err);
    if (err.response && err.response.data && err.response.data.msg) {
      ElMessage.error(err.response.data.msg);
    } else if (err.msg) {
      ElMessage.error(err.msg);
    } else {
      ElMessage.error('操作失败，请重试');
    }
  });
};

// 置顶设置
const topSettingVisible = ref<boolean>(false);
const topSettingForm = reactive({
  is_top: 0,
  top_priority: 1
});

const onTopSetting = (item: any) => {
  currentUser.value = item;
  // 初始化表单数据
  topSettingForm.is_top = 0;
  topSettingForm.top_priority = 1;

  // 获取保存的置顶设置
  if (item.uid || item.UID) {
    const uid = item.uid || item.UID;
    getUserTopSetting(uid).then((res: any) => {
      if (res && res.code === 0) {
        // 更新表单数据
        topSettingForm.is_top = res.data.is_top || 0;
        topSettingForm.top_priority = res.data.top_priority || 1;
      }
    }).catch((err: any) => {
      console.error('获取置顶设置失败:', err);
    });
  }

  // 打开模态框
  topSettingVisible.value = true;
};

const saveTopSetting = () => {
  if (!currentUser.value) return;

  console.log('置顶设置请求数据:', {
    uid: currentUser.value.uid,
    is_top: topSettingForm.is_top,
    top_priority: topSettingForm.top_priority
  });

  updateUserTopSetting({
    uid: currentUser.value.UID || currentUser.value.uid,
    is_top: Number(topSettingForm.is_top),
    top_priority: Number(topSettingForm.top_priority)
  }).then((res: any) => {
    console.log('置顶设置响应:', res);
    ElMessage.success('置顶设置成功');
    topSettingVisible.value = false;
  }).catch((err: any) => {
    console.error('置顶设置错误:', err);
    if (err.response && err.response.data && err.response.data.msg) {
      ElMessage.error(err.response.data.msg);
    } else if (err.msg) {
      ElMessage.error(err.msg);
    } else {
      ElMessage.error('操作失败，请重试');
    }
  });
};

// 官方标识设置
const officialSettingVisible = ref<boolean>(false);
const officialSettingForm = reactive({
  is_official: 0
});

const onOfficialSetting = (item: any) => {
  currentUser.value = item;
  // 初始化表单数据
  officialSettingForm.is_official = item.category === 'official' ? 1 : 0;
  // 打开模态框
  officialSettingVisible.value = true;
};

const saveOfficialSetting = () => {
  if (!currentUser.value) return;

  console.log('官方标识设置请求数据:', {
    uid: currentUser.value.uid,
    category: officialSettingForm.is_official === 1 ? 'official' : 'normal'
  });

  updateUserCategory({
    uid: currentUser.value.UID || currentUser.value.uid,
    category: officialSettingForm.is_official === 1 ? 'official' : 'normal'
  }).then((res: any) => {
    console.log('官方标识设置响应:', res);
    ElMessage.success('官方标识设置成功');
    officialSettingVisible.value = false;
    getUserList(); // 刷新用户列表
  }).catch((err: any) => {
    console.error('官方标识设置错误:', err);
    if (err.response && err.response.data && err.response.data.msg) {
      ElMessage.error(err.response.data.msg);
    } else if (err.msg) {
      ElMessage.error(err.msg);
    } else {
      ElMessage.error('操作失败，请重试');
    }
  });
};

// 初始化
onMounted(() => {
  getUserList();
});
</script>

<style lang="scss" scoped>
// 样式
.bd-title {
  border-bottom: 1px solid var(--el-card-border-color);
}
</style>
