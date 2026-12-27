import api from './api';

export async function createScheduledOrder(payload) {
  const response = await api.post('/scheduled-orders', payload);
  return response.data;
}

export async function fetchMyScheduledOrders(userId) {
  const response = await api.get('/scheduled-orders/my-orders', { params: { userId } });
  return response.data;
}

export async function cancelScheduledOrder(orderId, userId) {
  const response = await api.put(`/scheduled-orders/${orderId}/cancel`, null, {
    params: { userId },
  });
  return response.data;
}
