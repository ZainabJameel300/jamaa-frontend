import api from "./api";

export async function getAdminStats(signal) {
  const response = await api.get("/admin/stats", { signal });
  return response.data;
}

export async function getAdminUsers({ search, role }, signal) {
  const response = await api.get("/admin/users", { params: { search, role }, signal });
  return response.data;
}

export async function getAdminEvents(signal) {
  const response = await api.get("/admin/events", { signal });
  return response.data;
}

export async function getAdminBookings(signal) {
  const response = await api.get("/admin/bookings", { signal });
  return response.data;
}

export async function updateAdminUserRole(id, role) {
  const response = await api.patch(`/admin/users/${id}/role`, { role });
  return response.data;
}

export async function deleteAdminUser(id) {
  await api.delete(`/admin/users/${id}`);
}

export async function deleteAdminEvent(id) {
  await api.delete(`/admin/events/${id}`);
}
