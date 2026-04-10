import request from '@/utils/axios';

// 添加用户
export function userAddPost(data: any) {
  return request({
    url: '/manager/user/add',
    method: 'post',
    data
  });
}

// 用户列表
export function userListGet(params: any) {
  return request({
    url: '/manager/user/list',
    method: 'get',
    params
  });
}

// 封禁用户列表
export function userDisablelistGet(params: any) {
  return request({
    url: '/manager/user/disablelist',
    method: 'get',
    params
  });
}

// 好友列表
export function userFriendsGet(params: any) {
  return request({
    url: 'manager/user/friends',
    method: 'get',
    params
  });
}

// 黑名单列表
export function userBlacklistGet(params: any) {
  return request({
    url: 'manager/user/blacklist',
    method: 'get',
    params
  });
}

// 用户封禁/解禁
export function userLiftbanPut(params: any) {
  return request({
    url: `manager/user/liftban/${params.uid}/${params.status}`,
    method: 'put'
  });
}

// 管理员-列表
export function adminList() {
  return request({
    url: `manager/user/admin`,
    method: 'get'
  });
}

// 管理员-新增
export function adminAdd(data: any) {
  return request({
    url: `manager/user/admin`,
    method: 'post',
    data
  });
}

// 管理员-删除
export function adminDelete(params: any) {
  return request({
    url: `manager/user/admin`,
    method: 'delete',
    params
  });
}

// 内部用户-列表
export function internalList() {
  return request({
    url: `manager/user/internal`,
    method: 'get'
  });
}

// 内部用户-新增
export function internalAdd(data: any) {
  return request({
    url: `manager/user/internal`,
    method: 'post',
    data
  });
}

// 内部用户-删除
export function internalDelete(params: any) {
  return request({
    url: `manager/user/internal`,
    method: 'delete',
    params
  });
}

// 标签相关接口

// 获取标签列表
export function getLabels() {
  return request({
    url: '/v1/label',
    method: 'get'
  });
}

// 添加标签
export function addLabel(data: any) {
  return request({
    url: '/v1/label',
    method: 'post',
    data
  });
}

// 更新标签
export function updateLabel(id: string, data: any) {
  return request({
    url: `/v1/label/${id}`,
    method: 'put',
    data
  });
}

// 删除标签
export function deleteLabel(id: string) {
  return request({
    url: `/v1/label/${id}`,
    method: 'delete'
  });
}

// 获取标签详情
export function getLabelDetail(id: string) {
  return request({
    url: `/v1/label/${id}`,
    method: 'get'
  });
}

// 更新用户分类
export function updateUserCategory(data: any) {
  return request({
    url: '/manager/user/category',
    method: 'put',
    data
  });
}

// 获取用户列表（用于搜索）
export function getUserList(params: any) {
  return request({
    url: '/manager/user/list',
    method: 'get',
    params
  });
}

// 获取当前用户信息
export function getUserInfo() {
  return request({
    url: '/v1/user/current',
    method: 'get'
  });
}

// 更新用户设置
export function updateUserSetting(data: any) {
  return request({
    url: '/v1/user/current',
    method: 'put',
    data
  });
}

// 更新用户置顶设置
export function updateUserTopSetting(data: any) {
  return request({
    url: '/manager/user/top-setting',
    method: 'put',
    data
  });
}

// 获取用户置顶设置
export function getUserTopSetting(uid: string) {
  return request({
    url: '/manager/user/top-setting',
    method: 'get',
    params: {
      uid
    }
  });
}

// 重置密码/忘记密码
export function userPwdForget(data: any) {
  return request({
    url: `user/pwdforget`,
    method: 'post',
    data
  });
}