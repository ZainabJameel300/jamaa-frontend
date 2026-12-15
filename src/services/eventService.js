import api from './api'

export async function createEvent(eventData) {
  const response = await api.post('/event', eventData);
  return response.data;
}

