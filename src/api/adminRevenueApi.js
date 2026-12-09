import axiosInstance from './axiosInstance';

export const adminRevenueApi = {
  // 1. Subscriptions & Couples Ledger
  getSubscriptions: (params) => axiosInstance.get('/admin/revenue/subscriptions', { params }),
  getBundlePurchases: (params) => axiosInstance.get('/admin/revenue/bundle-purchases', { params }),

  // 2. Revenue KPIs & Executive Analytics
  getMetrics: (params) => axiosInstance.get('/admin/revenue/metrics', { params }),

  // 3. Paywall Impressions & 6-Stage Conversion Funnel
  getPaywallFunnel: () => axiosInstance.get('/admin/revenue/paywall-funnel'),

  // 4. Marketing ROI & Ad Spend CAC Engine
  getMarketingROI: () => axiosInstance.get('/admin/revenue/marketing-roi'),
  recordAdSpend: (payload) => axiosInstance.post('/admin/revenue/ad-spend', payload),

  // 5. Financial Operations (Refunds & Complimentary Grants)
  processRefund: (purchaseId, reason) => axiosInstance.post(`/admin/revenue/refund/${purchaseId}`, { reason }),
  grantComplimentary: (payload) => axiosInstance.post('/admin/revenue/complimentary-grant', payload),

  // 6. Coupons (10% - 90% multiples of 10)
  getCoupons: () => axiosInstance.get('/admin/coupons'),
  createCoupon: (payload) => axiosInstance.post('/admin/coupons', payload),
  toggleCoupon: (id, is_active) => axiosInstance.patch(`/admin/coupons/${id}/toggle`, { is_active }),
  deleteCoupon: (id) => axiosInstance.delete(`/admin/coupons/${id}`),
};
