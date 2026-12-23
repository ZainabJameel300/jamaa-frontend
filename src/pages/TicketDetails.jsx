import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
    getBookingbyId,
    cancelBooking,
    verifyBookingPayment
} from "../services/bookingService";
import Skeleton from "../components/Skeleton";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faArrowLeft,faImage,faLock,faGlobe} from "@fortawesome/free-solid-svg-icons";
import { MapContainer, TileLayer, CircleMarker } from "react-leaflet";
import GoogleMapsClickHandler from "../components/GoogleMapsClickHandler";
import "leaflet/dist/leaflet.css";
import "../style/TicketDetails.css";

function TicketDetails() {

    const { bookingId } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isCheckingPayment, setIsCheckingPayment] = useState(false);

    async function loadBooking() {
        try {
            const response = await getBookingbyId(bookingId);
            setBooking(response);

        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Unable to load booking.");

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let isCurrent = true;

        async function loadBookingAndCheckPayment() {
            try {
                const response = await getBookingbyId(bookingId);
                if (!isCurrent) return;
                setBooking(response);

                if (response.status === "Payment Pending" && response.paymentStatus === "Pending") {
                    setIsCheckingPayment(true);
                    try {
                        await verifyBookingPayment(bookingId);
                        const updatedBooking = await getBookingbyId(bookingId);
                        if (isCurrent) setBooking(updatedBooking);
                    } catch (err) {
                        if (isCurrent) {
                            setError(err.response?.data?.message || "Unable to verify payment.");
                        }
                    } finally {
                        if (isCurrent) setIsCheckingPayment(false);
                    }
                }
            } catch (err) {
                if (isCurrent) {
                    setError(err.response?.data?.message || "Unable to load booking.");
                }
            } finally {
                if (isCurrent) setLoading(false);
            }
        }

        loadBookingAndCheckPayment();

        return () => {
            isCurrent = false;
        };
    }, [bookingId]);

    async function handleCancelBooking() {

        if (!window.confirm("Are you sure you want to cancel this booking?")) {
            return;
        }

        try {
            setError("");
            await cancelBooking(bookingId);
            await loadBooking();

        } catch (err) {
            setError(err.response?.data?.message || "Unable to cancel booking.");
        }
    }

    async function handleVerifyPayment() {
        try {
            setIsCheckingPayment(true);
            setError("");
            const result = await verifyBookingPayment(bookingId);
            if (!result.paid) {
                setError("Payment has not been confirmed yet. Please try again shortly.");
                return;
            }
            await loadBooking();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to verify payment.");
        } finally {
            setIsCheckingPayment(false);
        }
    }

    if (loading) {
        return (
            <div className="ticket-details-page">
                <span className="skeleton-loading-label" role="status">Loading booking.</span>
                <button className="ticket-back-button" type="button" onClick={() => navigate(-1)}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                    Back to My Tickets
                </button>
                <Skeleton className="ticket-cover" />
                <div className="ticket-details-layout">
                    <div className="skeleton-stack">
                        <Skeleton width="72%" height={42} />
                        <Skeleton width="38%" height={16} />
                        <Skeleton width="90%" height={15} />
                        <Skeleton width="70%" height={15} />
                    </div>
                    <div className="ticket-booking-card">
                        <Skeleton width="48%" height={14} />
                        <Skeleton width="32%" height={26} />
                        <Skeleton width="85%" height={16} />
                        <Skeleton width="65%" height={16} />
                    </div>
                </div>
            </div>
        );
    }

    if (!booking?.event) {
        return <p className="error">{error || "Booking not found."}</p>;
    }

    const event = booking.event;

    return (
        <div className="ticket-details-page">

            <button
                className="ticket-back-button"
                onClick={() => navigate(-1)}
            >
                <FontAwesomeIcon icon={faArrowLeft} />
                Back to My Tickets
            </button>

            {error && <p className="error">{error}</p>}

            <div className="ticket-cover">
                {event.image ? (
                    <img src={event.image} alt={event.title} />
                ) : (
                    <FontAwesomeIcon icon={faImage} />
                )}
            </div>

            <div className="ticket-details-layout">

                <div className="ticket-event-content">

                    <h1>{event.title}</h1>

                    {/* <p className="ticket-host">
                        Hosted by {event.organizer?.fullName}
                    </p> */}

                    <div className="ticket-pills">
                        {event.category?.map(category => (
                            <span key={category._id}>
                                {category.category}
                            </span>
                        ))}
                    </div>

                    <section className="ticket-content-section">

                        <h3>About this event</h3>

                        <p>{event.descreption}</p>

                    </section>

                    <section className="ticket-content-section">

                        <h3>Activities</h3>

                        <div className="ticket-pills">
                            {event.activity?.map((activity, index) => (
                                <span key={index}>{activity}</span>
                            ))}
                        </div>

                    </section>

                    <section className="ticket-content-section">

                        <h3>Location</h3>

                        <p>{event.location?.address}</p>

                        {event.location?.latitude != null &&
                         event.location?.longitude != null && (

                            <MapContainer
                                center={[
                                    event.location.latitude,
                                    event.location.longitude
                                ]}
                                zoom={15}
                                scrollWheelZoom={false}
                                className="ticket-location-map"
                            >

                                <GoogleMapsClickHandler
                                    coordinates={[
                                        event.location.latitude,
                                        event.location.longitude
                                    ]}
                                />
                                <TileLayer
                                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution="&copy; OpenStreetMap contributors"
                                />

                                <CircleMarker
                                    center={[
                                        event.location.latitude,
                                        event.location.longitude
                                    ]}
                                    radius={10}
                                    pathOptions={{
                                        color: "#254D40",
                                        fillColor: "#254D40",
                                        fillOpacity: 1
                                    }}
                                />

                            </MapContainer>
                        )}

                    </section>

                    {event.organizer && (

                        <div className="ticket-organizer">

                            <div className="ticket-organizer-avatar">
                                {event.organizer.avatar ? (
                                    <img
                                        src={event.organizer.avatar}
                                        alt={event.organizer.fullName}
                                    />
                                ) : (
                                    event.organizer.username?.charAt(0).toUpperCase()
                                )}
                            </div>

                            <div>
                                <h3>{event.organizer.fullName}</h3>
                                <p>{event.organizer.bio}</p>
                            </div>

                        </div>

                    )}

                </div>

                <div className="ticket-booking-card">

                    <h3>Your Booking</h3>

                    <span className={`ticket-status ${booking.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {booking.status}
                    </span>

                    <h2 className="ticket-booking-price">
                        {event.isPaid ? `${event.price} BHD` : "Free"}
                    </h2>

                    <div className="ticket-booking-field">
                        <h4>Booked by</h4>
                        <p>{booking.user?.fullName}</p>
                    </div>

                    <div className="ticket-booking-field">
                        <h4>When</h4>
                        <p>
                            {new Date(event.startDate).toLocaleDateString("en-GB", {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                            })}
                        </p>

                        <p>{event.startTime} - {event.endTime}</p>
                    </div>

                    <div className="ticket-booking-field">
                        <h4>Where</h4>
                        <p>{event.location?.address}</p>
                    </div>

                    <div className="ticket-booking-field">
                        <h4>Booking date</h4>
                        <p>
                            {new Date(booking.createdAt).toLocaleDateString("en-GB")}
                        </p>
                    </div>

                    <div className="ticket-booking-field">
                        <h4>Event type</h4>
                        <p>
                            <FontAwesomeIcon
                                icon={event.isPublic ? faGlobe : faLock}
                            />
                            {" "}
                            {event.isPublic ? "Public Event" : "Private Event"}
                        </p>
                    </div>

                    {booking.status === "Pending" && (
                        <p className="ticket-booking-message">
                            {booking.paymentStatus === "Paid"
                                ? "Your payment is confirmed. Your request is awaiting organizer approval."
                                : "Your request is awaiting organizer approval."}
                        </p>
                    )}

                    {booking.status === "Payment Pending" && (
                        <>
                            <p className="ticket-booking-message">
                                Your payment is awaiting confirmation. This booking is not a ticket yet.
                            </p>
                            <button
                                className="cancel-booking-button"
                                onClick={handleVerifyPayment}
                                disabled={isCheckingPayment}
                            >
                                {isCheckingPayment ? "Checking payment..." : "Check payment status"}
                            </button>
                        </>
                    )}

                    {booking.status === "Approved" && (
                        <p className="ticket-booking-message">
                            Your booking has been confirmed. See you there!
                        </p>
                    )}

                    {booking.status === "Rejected" && (
                        <p className="ticket-booking-message">
                            Your booking request has been declined.
                        </p>
                    )}

                    {booking.status === "Cancelled" && (
                        <p className="ticket-booking-message">
                            You have cancelled this booking.
                        </p>
                    )}

                    {(booking.status === "Approved" ||
                      (booking.status === "Pending" && booking.paymentStatus !== "Pending")) && (

                        <button
                            className="cancel-booking-button"
                            onClick={handleCancelBooking}
                        >
                            {booking.status === "Pending"
                                ? "Cancel Request"
                                : "Cancel Booking"}
                        </button>

                    )}

                </div>

            </div>

        </div>
    );
}

export default TicketDetails;
