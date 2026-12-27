import api from './api';

export async function createMealPlan(payload) {
  const response = await api.post('/meal-plans', payload);
  return response.data;
}

export async function fetchMyMealPlans(userId) {
  const response = await api.get('/meal-plans/my-plans', { params: { userId } });
  return response.data;
}

export async function cancelMealPlan(planId, userId) {
  const response = await api.put(`/meal-plans/${planId}/cancel`, null, {
    params: { userId },
  });
  return response.data;
}

export async function cancelMealPlanDay(planId, itemId, userId) {
  const response = await api.put(`/meal-plans/${planId}/items/${itemId}/cancel`, null, {
    params: { userId },
  });
  return response.data;
}

export async function replaceMealPlanDay(planId, itemId, foodItemId, userId) {
  const response = await api.put(`/meal-plans/${planId}/items/${itemId}/replace`, null, {
    params: { foodItemId, userId },
  });
  return response.data;
}
