// lib/api.js
// Helper terpusat untuk memanggil backend Express (concert-backend)

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }

  return data;
}

export function loginUser({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerUser({ name, email, password, phone }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, phone }),
  });
}

export function registerOrganizer({ name, email, password, phone, company_name, company_description }) {
  return apiRequest('/auth/register-organizer', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, phone, company_name, company_description }),
  });
}

export function getEvents(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/events${query ? `?${query}` : ''}`, { cache: 'no-store' });
}

export function getCategories() {
  return apiRequest('/categories', { cache: 'no-store' });
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getMyOrders(token) {
  return apiRequest('/orders/mine', { headers: authHeaders(token), cache: 'no-store' });
}

export function getMyTickets(token) {
  return apiRequest('/tickets/mine', { headers: authHeaders(token), cache: 'no-store' });
}

export function getMyEvents(token) {
  return apiRequest('/events/mine', { headers: authHeaders(token), cache: 'no-store' });
}

export function getDashboardSummary(token) {
  return apiRequest('/dashboard/summary', { headers: authHeaders(token), cache: 'no-store' });
}

export function getAllOrders(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/orders${query ? `?${query}` : ''}`, { headers: authHeaders(token), cache: 'no-store' });
}

export function getPayments(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/payments${query ? `?${query}` : ''}`, { headers: authHeaders(token), cache: 'no-store' });
}

export function getAllEventsAdmin(token) {
  return apiRequest('/events/admin', { headers: authHeaders(token), cache: 'no-store' });
}

export function verifyPaymentAction(token, id, action, note) {
  return apiRequest(`/payments/${id}/verify`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ action, note }),
  });
}

export function approveEventAction(token, id, approval_status) {
  return apiRequest(`/events/${id}/approve`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ approval_status }),
  });
}

export function getOrderById(token, id) {
  return apiRequest(`/orders/${id}`, { headers: authHeaders(token), cache: 'no-store' });
}

export function getPaymentMethods() {
  return apiRequest('/payments/methods', { cache: 'no-store' });
}

export async function uploadPaymentProof(token, orderId, { file, payment_method_id }) {
  const formData = new FormData();
  formData.append('proof', file);
  if (payment_method_id) formData.append('payment_method_id', payment_method_id);

  const res = await fetch(`${API_BASE_URL}/orders/${orderId}/payments`, {
    method: 'POST',
    headers: authHeaders(token),
    body: formData,
  });

  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Gagal mengunggah bukti pembayaran');
  }

  return data;
}

// --- ADMIN ORGANIZER ---
export function getPendingOrganizers(token) {
  return apiRequest('/admin/organizers/pending', { headers: authHeaders(token), cache: 'no-store' });
}

export function verifyOrganizerAction(token, id, action) {
  return apiRequest(`/admin/organizers/${id}/verify`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ action }),
  });
}

// --- ORGANIZER CREATE EVENT ---
export function getVenues() {
  return apiRequest('/venues', { cache: 'no-store' });
}

export function createEvent(token, data) {
  return apiRequest('/events', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

export async function createEventWithPoster(token, formData) {
  const res = await fetch(`${API_BASE_URL}/events`, {
    method: 'POST',
    headers: authHeaders(token),
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Gagal membuat event');
  }
  return data;
}

// --- ADMIN KELOLA VENUE ---
export function createVenue(token, data) {
  return apiRequest('/venues', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

// --- TIKET & DELETE EVENT ---
export function createTicketCategory(token, eventId, data) {
  return apiRequest(`/events/${eventId}/ticket-categories`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

export function deleteEventAction(token, id) {
  return apiRequest(`/events/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

// --- DETAIL EVENT & BELI TIKET ---
export function getEventById(id) {
  return apiRequest(`/events/${id}`, { cache: 'no-store' });
}

export function createOrder(token, data) {
  return apiRequest('/orders', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

// --- EDIT EVENT ---
export async function updateEventWithPoster(token, id, formData) {
  const res = await fetch(`${API_BASE_URL}/events/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Gagal mengupdate event');
  }
  return data;
}

// --- BUKA/TUTUP PENJUALAN ---
export function updateSalesStatus(token, eventId, status) {
  return apiRequest(`/events/${eventId}/sales-status`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ sales_status: status }),
  });
}

// --- CANCEL & HAPUS HISTORY ORDER (CUMA ADA SATU SEKARANG) ---
export function cancelOrderAction(token, orderId) {
  return apiRequest(`/orders/${orderId}/cancel`, {
    method: 'PATCH',
    headers: authHeaders(token),
  });
}

export function deleteOrderHistoryAction(token, orderId) {
  return apiRequest(`/orders/${orderId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

// --- TAMBAHAN UNTUK GRAFIK LAPORAN ---
export function getChartData(token) {
  return apiRequest('/dashboard/chart-data', {
    headers: authHeaders(token),
    cache: 'no-store',
  });
}
