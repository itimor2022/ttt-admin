import http from '@/utils/axios';

/**
 * 钱包管理 API
 */

// 获取充值订单列表
export const getRechargeList = (params: { page?: number; page_size?: number; status?: number }) => {
  return http.get('/manager/wallet/recharge/list', params);
};

// 审核通过充值
export const approveRecharge = (id: number, remark?: string) => {
  return http.post(`/manager/wallet/recharge/${id}/approve`, { remark });
};

// 拒绝充值
export const rejectRecharge = (id: number, remark?: string) => {
  return http.post(`/manager/wallet/recharge/${id}/reject`, { remark });
};

// 获取提现订单列表
export const getWithdrawList = (params: { page?: number; page_size?: number; status?: number }) => {
  return http.get('/manager/wallet/withdraw/list', params);
};

// 审核通过提现
export const approveWithdraw = (id: number, remark?: string) => {
  return http.post(`/manager/wallet/withdraw/${id}/approve`, { remark });
};

// 拒绝提现
export const rejectWithdraw = (id: number, remark?: string) => {
  return http.post(`/manager/wallet/withdraw/${id}/reject`, { remark });
};

// 获取流水记录
export const getRecords = (params: { page?: number; page_size?: number }) => {
  return http.get('/manager/wallet/records', params);
};

// 获取统计数据
export const getStatistics = () => {
  return http.get('/manager/wallet/statistics');
};

// ========== 红包管理 ==========

// 获取红包列表
export const getRedPacketList = (params: { page?: number; page_size?: number; status?: number; uid?: string }) => {
  return http.get('/manager/wallet/redpacket/list', params);
};

// 获取红包详情
export const getRedPacketDetail = (packetNo: string) => {
  return http.get(`/manager/wallet/redpacket/${packetNo}`);
};

// 获取红包领取记录
export const getRedPacketRecords = (packetNo: string) => {
  return http.get(`/manager/wallet/redpacket/${packetNo}/records`);
};

// 手动退回红包
export const refundRedPacket = (packetNo: string) => {
  return http.post(`/manager/wallet/redpacket/${packetNo}/refund`);
};

// ========== 转账管理 ==========

// 获取转账列表
export const getTransferList = (params: { page?: number; page_size?: number; status?: number; uid?: string }) => {
  return http.get('/manager/wallet/transfer/list', params);
};

// 获取转账详情
export const getTransferDetail = (transferNo: string) => {
  return http.get(`/manager/wallet/transfer/${transferNo}`);
};

// ========== 实名认证审核 ==========

// 获取实名认证列表
export const getRealNameList = (params: { page?: number; page_size?: number; status?: number }) => {
  return http.get('/manager/wallet/real_name/list', params);
};

// 审核通过实名认证
export const approveRealName = (id: number, remark?: string) => {
  return http.post(`/manager/wallet/real_name/${id}/approve`, { remark });
};

// 拒绝实名认证
export const rejectRealName = (id: number, remark?: string) => {
  return http.post(`/manager/wallet/real_name/${id}/reject`, { remark });
};

// ========== 钱包余额管理 ==========

// 获取用户余额
export const getUserBalance = (uid: string) => {
  return http.get(`/manager/wallet/balance/${uid}`);
};

// 获取有余额的用户列表
export const getBalanceList = (params: { page?: number; page_size?: number }) => {
  return http.get('/manager/wallet/balance/list', params);
};

// ========== 利率管理 ==========

// 获取当前利率设置
export const getInterestRate = () => {
  return http.get('/manager/wallet/interest_rate');
};

// 设置利率
export const setInterestRate = (interest_rate: number) => {
  return http.put('/manager/wallet/interest_rate', { interest_rate });
};

// 调整用户钱包认证状态
export const updateRealNameStatus = (data: {
  uid: string;
  real_name_status: number;
  real_name?: string;
  id_card?: string;
}) => {
  return http.put('/manager/wallet/real_name/status', data);
};

// ========== 利息发放记录 ==========

// 获取利息发放记录
export const getInterestRecords = (params: {
  page?: number;
  page_size?: number;
  uid?: string;
  start_date?: string;
  end_date?: string;
}) => {
  return http.get('/manager/wallet/interest/records', params);
};

// 获取利息发放统计
export const getInterestStatistics = () => {
  return http.get('/manager/wallet/interest/statistics');
};

// 调整用户钱包余额
export const adjustUserBalance = (data: {
  uid: string;
  amount: number;
  remark: string;
}) => {
  return http.post('/manager/wallet/balance/adjust', data);
};

