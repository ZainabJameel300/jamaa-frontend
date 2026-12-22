import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { myBookings, getBookingQRCode } from "../services/bookingService";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faTicket,faImage,faArrowRight} from "@fortawesome/free-solid-svg-icons";
import EmptyState from "./EmptyState";
import Skeleton from "./Skeleton";
import "../style/MyTickets.css";
import "../style/EventRequests.css";
import { SkeletonWrapper } from "react-skeletonify";

function MyTickets() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate()

    useEffect(() => {
        let isCurrent = true;

        myBookings()
            .then((response) => {
                if (!isCurrent) return;

                const seenEvents = new Set();
                const recentBookings = [...response]
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .filter((booking) => {
                        const eventId = booking.event?._id?.toString();
                        const key = eventId || `booking:${booking._id}`;

                        if (seenEvents.has(key)) {
                            return false;
                        }

                        seenEvents.add(key);
                        return true;
                    });

                setBookings(recentBookings);
            })
            .catch((err) => {
                if (isCurrent) {
                    setError(err.response?.data?.message || "Unable to load tickets.");
                }
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="my-tickets-list">
                <span className="skeleton-loading-label" role="status">Loading tickets.</span>
                {[1, 2].map((row) => (
                    <div className="ticket-card" key={row} aria-hidden="true">
                        <Skeleton className="ticket-image" />
                        <div className="ticket-information skeleton-stack">
                            <Skeleton className="skeleton--pill" width={72} height={20} />
                            <Skeleton width="70%" height={23} />
                            <Skeleton width="56%" height={13} />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return <p className="error">{error}</p>;
    }

    if (bookings.length === 0) {
        return (
            <EmptyState
                icon={faTicket}
                title="No tickets yet"
                description="Events you book will appear here."
            />
        );
    }

    return (
        <div className="my-tickets-list">

            {bookings.map((booking) => (

                <div className="ticket-card" key={booking._id}>

                    <div className="ticket-image">
                        {booking.event?.image ? (
                            <img
                                src={booking.event.image}
                                alt={booking.event.title}
                            />
                        ) : (
                            <FontAwesomeIcon icon={faImage} />
                        )}
                    </div>

                    <div className="ticket-information">

                        <span className={`ticket-status ${booking.status.toLowerCase().replace(/\s+/g, "-")}`}>
                            {booking.status}
                        </span>

                        <h2>{booking.event?.title || "Event unavailable"}</h2>

                        {booking.event && (
                            <p>
                                {new Date(booking.event.startDate).toLocaleDateString("en-GB", {
                                    weekday: "short",
                                    day: "numeric",
                                    month: "short"
                                })}
                                {" · "}
                                {booking.event.startTime}
                                {" / "}
                                {booking.event.location?.address}
                            </p>
                        )}

                    </div>

                    <button className="ticket-details-button"
                     onClick={()=> navigate(`/tickets/${booking._id}`)}
                    >
                        View Details
                        <FontAwesomeIcon icon={faArrowRight} />
                    </button>

                </div>

            ))}

        </div>
    );
}

export default MyTickets;
