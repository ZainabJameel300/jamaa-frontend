import api from './api';

export async function getProfileById(userId) {
    const response = await api.get(`/profile/${userId}`);
    return response.data;
}

export async function updateProfile(userId, postBody) {
    const response = await api.put(`/profile/${userId}`, postBody);
    return response.data;
}

export async function savePersonalityScores(scores) {
    const response = await api.patch("/profile/personality", scores);
    return response.data;
}
