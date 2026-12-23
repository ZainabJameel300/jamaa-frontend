import api from './api'

export async function getEvents() {
  const response = await api.get('/event');
  return response.data;
}

export async function createEvent(eventData) {
  const response = await api.post('/event', eventData);
  return response.data;
}

export async function analyzeEvent(eventText) {
  const response = await api.post('/analysis/analyze', { eventText });
  return response.data;
}

export async function getAllEvents(search = "", category="") {
    const response = await api.get('/event',{
        params:{
            search:search,
            category: category
        }
    });
    return response.data;
}

export async function getEventById(eventId) {
    const response = await api.get(`/event/${eventId}`);
    return response.data;
}

export async function getMyEvents() {
    const response = await api.get('/event/my-events');
    return response.data;
}

export async function updateEvent(eventId, postBody) {
    const response = await api.put(`/event/${eventId}`, postBody);
    return response.data;
}

export async function deleteEvent(eventId) {
    const response = await api.delete(`/event/${eventId}`);
    return response.data;
}
