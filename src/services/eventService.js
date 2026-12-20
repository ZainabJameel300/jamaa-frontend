import api from './api'

export async function getEvents() {
  const response = await api.get('/event');
  return response.data;
}

export async function createEvent(eventData) {
  const response = await api.post('/event', eventData);
  return response.data;
}

