import api from './api'

export async function createBooking(eventId,postBody) {
    const response = await api.post(`/booking/event/${eventId}`, postBody);
    return response.data;
}

export async function verifyBookingPayment(bookingId) {
    const response = await api.post(`/booking/${bookingId}/verify-payment`);
    return response.data;
}

export async function verifyPaymentByTrackId(trackId) {
    const response = await api.post('/booking/verify-payment', { track_id: trackId });
    return response.data;
}

 export async function myBookings (){
    const respone = await api.get('/booking/my-bookings')
    return respone.data;
}

export async function getBookingbyId(bookingId){
    const respone = await api.get(`/booking/${bookingId}`)
    return respone.data
}

export async function cancelBooking(bookingId){
    const respone = await api.patch(`/booking/${bookingId}/cancel`)
    return respone.data
}

export async function getMyEventsBookings(eventId){
    const respone = await api.get(`/booking/event/${eventId}`)
    return respone.data
}

export async function updateBookingStatus(bookingId, status) {
    const response = await api.patch(
        `/booking/${bookingId}/status`,
        { status: status }
    );

    return response.data;
}

export async function getEventRequests(){
    const respone = await api.get('booking/event-requests')
    return respone.data
}

export async function getBookingQRCode(bookingId) {
    const response = await api.get(`/booking/${bookingId}/qrcode`);
    return response.data;
}