import api from './api'

const index = async (roomId) => {
  const response = await api.get(`/chat/${roomId}`)

  return response.data
}

const create = async (roomId, text) => {
  const response = await api.post(`/chat/${roomId}`, { text })

  return response.data
}

const getOrCreateRoom = async (eventId) => {
    const response = await api.post(`/chat/room/${eventId}`)
    return response.data
}

export { index, create, getOrCreateRoom }
