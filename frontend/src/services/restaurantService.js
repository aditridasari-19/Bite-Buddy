import api from './api';

export async function fetchRestaurants({ openOnly = false, search = '' } = {}) {
  const params = {};
  if (openOnly) params.openOnly = true;
  if (search) params.search = search;
  const response = await api.get('/restaurants', { params });
  return response.data;
}

export async function fetchRestaurantById(id) {
  const response = await api.get(`/restaurants/${id}`);
  return response.data;
}

export async function fetchRestaurantMenu(id) {
  const response = await api.get(`/restaurants/${id}/menu`);
  return response.data;
}

export async function fetchFoodItems({ search = '', category = '', maxPrice = '', specialsOnly = false } = {}) {
  const params = {};
  if (search) params.search = search;
  if (category) params.category = category;
  if (maxPrice) params.maxPrice = maxPrice;
  if (specialsOnly) params.specialsOnly = true;
  const response = await api.get('/food', { params });
  return response.data;
}

export async function fetchCategories() {
  const response = await api.get('/categories');
  return response.data;
}
