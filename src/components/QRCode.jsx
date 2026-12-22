import { useState, useEffect } from "react";
import { getBookingQRCode } from "../services/bookingService";

function QRCode({ bookingId }) {

    const [qrCode, setQRCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    async function loadQRCode() {
        try {
            setLoading(true);
            setError("");
            setQRCode("");

            const response = await getBookingQRCode(bookingId);

            setQRCode(response.qrCode);

        } catch (err) {
            console.log(err);
            setError(
                err.response?.data?.message || "Unable to load QR Code."
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (bookingId) {
            loadQRCode();
        }
    }, [bookingId]);

    return (
        <div className="booking-qr-code">

            {loading && <p>Loading QR Code...</p>}

            {error && <p className="error">{error}</p>}

            {!loading && qrCode && (
                <img src={qrCode} alt="Booking QR Code" />
            )}

        </div>
    );
}

export default QRCode;