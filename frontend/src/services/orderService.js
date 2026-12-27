import api from './api';

export async function placeOrder(payload) {
  const response = await api.post('/orders', payload);
  return response.data;
}

export async function fetchMyOrders(userId) {
  const response = await api.get('/orders/my-orders', { params: { userId } });
  return response.data;
}

export async function fetchOrderDetails(orderId) {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
}

export async function cancelOrder(orderId, userId) {
  const response = await api.put(`/orders/${orderId}/cancel`, null, {
    params: { userId },
  });
  return response.data;
}

export async function updateOrderStatus(orderId, status) {
  const response = await api.put(`/orders/${orderId}/status`, null, {
    params: { status },
  });
  return response.data;
}

export async function fetchIndividualBills(orderId, requesterId) {
  const response = await api.get(`/orders/${orderId}/individual-bills`, {
    params: { requesterId },
  });
  return response.data;
}

export async function markStudentPaymentStatus(orderId, userId, status = 'MARKED_AS_PAID') {
  const response = await api.put(`/orders/${orderId}/payment-status`, null, {
    params: { userId, status },
  });
  return response.data;
}
