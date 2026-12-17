import api from './api'

export async function createEvent(postBody) {
    const response = await api.post('/event', postBody);
    return response.data;
}

export async function getAllEvents(search = "") {
    const response = await api.get('/event',{
        params:{
            search:search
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