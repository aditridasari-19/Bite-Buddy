import api from './api';

export async function createGroup(creatorId, restaurantId, durationMinutes) {
  const response = await api.post('/groups', { creatorId, restaurantId, durationMinutes });
  return response.data;
}

export async function fetchActiveGroups(collegeName) {
  const response = await api.get('/groups/active', { params: { collegeName } });
  return response.data;
}

export async function fetchGroupRoom(groupId) {
  const response = await api.get(`/groups/${groupId}`);
  return response.data;
}

export async function sendJoinRequest(groupId, userId) {
  const response = await api.post(`/groups/${groupId}/join-request`, null, {
    params: { userId },
  });
  return response.data;
}

export async function acceptJoinRequest(groupId, requestId, creatorId) {
  const response = await api.put(`/groups/${groupId}/requests/${requestId}/accept`, null, {
    params: { creatorId },
  });
  return response.data;
}

export async function rejectJoinRequest(groupId, requestId, creatorId) {
  const response = await api.put(`/groups/${groupId}/requests/${requestId}/reject`, null, {
    params: { creatorId },
  });
  return response.data;
}

export async function addGroupItem(groupId, userId, foodItemId, quantity = 1) {
  const response = await api.post(`/groups/${groupId}/items`, { userId, foodItemId, quantity });
  return response.data;
}

export async function removeGroupItem(groupId, itemId, userId) {
  const response = await api.delete(`/groups/${groupId}/items/${itemId}`, {
    params: { userId },
  });
  return response.data;
}

export async function closeGroup(groupId, creatorId) {
  const response = await api.put(`/groups/${groupId}/close`, null, {
    params: { creatorId },
  });
  return response.data;
}

export async function checkoutGroup(groupId, creatorId, deliveryAddress) {
  const response = await api.post(`/groups/${groupId}/checkout`, null, {
    params: { creatorId, deliveryAddress },
  });
  return response.data;
}

export async function fetchNotifications(userId) {
  const response = await api.get('/notifications', { params: { userId } });
  return response.data;
}
