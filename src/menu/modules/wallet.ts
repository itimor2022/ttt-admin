const wallet: Menu.MenuOptions = {
  component: '/wallet/recharge',
  name: 'wallet',
  path: '/wallet',
  meta: {
    icon: 'i-bd-wallet',
    isAffix: false,
    isFull: false,
    isHide: false,
    isKeepAlive: true,
    isLink: '',
    index: 4,
    title: '钱包管理'
  },
  children: [
    {
      component: '/wallet/recharge',
      name: 'walletRecharge',
      path: '/wallet/recharge',
      meta: {
        icon: 'i-bd-wallet',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '充值审核'
      }
    },
    {
      component: '/wallet/withdraw',
      name: 'walletWithdraw',
      path: '/wallet/withdraw',
      meta: {
        icon: 'i-bd-bank-card',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '提现审核'
      }
    },
    {
      component: '/wallet/redpacket',
      name: 'walletRedpacket',
      path: '/wallet/redpacket',
      meta: {
        icon: 'i-bd-red-envelopes',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '红包记录'
      }
    },
    {
      component: '/wallet/transfer',
      name: 'walletTransfer',
      path: '/wallet/transfer',
      meta: {
        icon: 'i-bd-exchange',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '转账记录'
      }
    },
    {
      component: '/wallet/records',
      name: 'walletRecords',
      path: '/wallet/records',
      meta: {
        icon: 'i-bd-list',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '流水记录'
      }
    },
    {
      component: '/wallet/real-name',
      name: 'walletRealName',
      path: '/wallet/real-name',
      meta: {
        icon: 'i-bd-id-card',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '实名认证审核'
      }
    },
    {
      component: '/wallet/balance',
      name: 'walletBalance',
      path: '/wallet/balance',
      meta: {
        icon: 'i-bd-wallet',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '钱包余额管理'
      }
    },
    {
      component: '/wallet/interest',
      name: 'walletInterest',
      path: '/wallet/interest',
      meta: {
        icon: 'i-bd-line-chart',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '钱包利息设置'
      }
    },
    {
      component: '/wallet/interest-records',
      name: 'walletInterestRecords',
      path: '/wallet/interest-records',
      meta: {
        icon: 'i-bd-records',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '利息发放记录'
      }
    },
    {
      component: '/wallet/balance-adjust',
      name: 'walletBalanceAdjust',
      path: '/wallet/balance-adjust',
      meta: {
        icon: 'i-bd-exchange',
        isAffix: false,
        isFull: false,
        isHide: false,
        isKeepAlive: true,
        isLink: '',
        title: '调整用户余额'
      }
    }
  ]
};
export default wallet;

