import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { verifyPaymentByTrackId } from "../services/bookingService";

const MAX_STATUS_CHECKS = 20;
const STATUS_CHECK_INTERVAL_MS = 3000;

function PaymentReturnPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const trackId = searchParams.get("track_id");
    const [message, setMessage] = useState("Checking your payment...");
    const [error, setError] = useState("");
    const [retryKey, setRetryKey] = useState(0);
    const [bookingId, setBookingId] = useState("");
    const missingTrackId = !trackId;

    useEffect(() => {
        if (missingTrackId) return undefined;

        let isCurrent = true;
        let timeoutId;
        let checks = 0;

        async function checkPayment() {
            try {
                const result = await verifyPaymentByTrackId(trackId);
                if (!isCurrent) return;

                if (result.booking_id) setBookingId(result.booking_id);
                if (result.paid) {
                    navigate(`/tickets/${result.booking_id}`, { replace: true });
                    return;
                }

                setError("");
                setMessage(
                    result.status === "pending_merchant"
                        ? "Your payment is still processing. We’ll check again shortly."
                        : "We haven’t received payment confirmation yet. We’ll check again shortly."
                );
            } catch (requestError) {
                if (!isCurrent) return;
                setError(
                    requestError.response?.data?.message
                        || "Unable to check payment status right now."
                );
            }

            checks += 1;
            if (checks < MAX_STATUS_CHECKS) {
                timeoutId = window.setTimeout(checkPayment, STATUS_CHECK_INTERVAL_MS);
            } else if (isCurrent) {
                setMessage("Payment is not confirmed yet.");
            }
        }

        checkPayment();

        return () => {
            isCurrent = false;
            window.clearTimeout(timeoutId);
        };
    }, [trackId, missingTrackId, navigate, retryKey]);

    return (
        <main className="event-details event-details--state">
            <div className="event-details__notice" role={error || missingTrackId ? "alert" : "status"}>
                <h1>{error || missingTrackId ? "Payment status unavailable" : "Confirming your payment"}</h1>
                <p>
                    {missingTrackId
                        ? "The payment return link is missing its payment reference."
                        : error || message}
                </p>
                {bookingId && (
                    <Link to={`/tickets/${bookingId}`}>View booking status</Link>
                )}
                <button type="button" onClick={() => {
                    setError("");
                    setMessage("Checking your payment...");
                    setRetryKey((current) => current + 1);
                }}>
                    Check again
                </button>
                <Link to="/event">Browse events</Link>
            </div>
        </main>
    );
}

export default PaymentReturnPage;
