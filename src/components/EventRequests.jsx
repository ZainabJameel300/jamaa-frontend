import { useState, useEffect } from "react";
import { getEventRequests, updateBookingStatus } from "../services/bookingService";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInbox, faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import EmptyState from "./EmptyState";
import Skeleton from "./Skeleton";
import "../style/EventRequests.css";
import { SkeletonWrapper } from "react-skeletonify";

function EventRequests() {

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadRequests() {
        try {
            setLoading(true);
            setError("");

            const response = await getEventRequests();
            setRequests(response);

        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Unable to load requests.");

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadRequests();
    }, []);

    async function handleUpdateStatus(bookingId, status) {
        try {
            setError("");
            await updateBookingStatus(bookingId, status);
            await loadRequests();

        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Unable to update request.");
        }
    }

    if (loading) {
        return (
            <div className="event-requests-list">
                <span className="skeleton-loading-label" role="status">Loading requests.</span>
                {[1, 2].map((row) => (
                    <div className="event-request-card" key={row} aria-hidden="true">
                        <div className="request-user">
                            <Skeleton className="request-avatar skeleton--pill" />
                            <div className="request-user-info skeleton-stack">
                                <Skeleton width={120} height={16} />
                                <Skeleton width={82} height={12} />
                            </div>
                            <Skeleton className="skeleton--pill" width={68} height={27} />
                        </div>
                        <Skeleton width="60%" height={23} />
                        <Skeleton width="40%" height={14} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="event-requests-list">

            {error && <p className="error">{error}</p>}

            {loading ? (

                <SkeletonWrapper
                    loading={loading}
                    overrideConfig={{
                        background: "#E3E3D8",
                        borderRadius: "8px",
                        animation: "animation-1"
                    }}
                >

                    {[1, 2].map((item) => (

                        <div className="event-request-card" key={item}>

                            <div className="request-user">

                                <div className="request-avatar">
                                    U
                                </div>

                                <div className="request-user-info">
                                    <h3>Full Name</h3>
                                    <p>@username</p>
                                </div>

                                <span className="request-status">
                                    Pending
                                </span>

                            </div>

                            <div className="request-event-info">

                                <span className="request-label">
                                    REQUESTED EVENT
                                </span>

                                <h2>Event Title Placeholder</h2>

                                <p>Requested on 21 Dec 2026</p>

                            </div>

                            <div className="request-actions">

                                <button
                                    className="reject-request-button"
                                    disabled
                                >
                                    Reject
                                </button>

                                <button
                                    className="approve-request-button"
                                    disabled
                                >
                                    Approve
                                </button>

                            </div>

                        </div>

                    ))}

                </SkeletonWrapper>

            ) : requests.length === 0 && !error ? (

                <EmptyState
                    icon={faInbox}
                    title="No pending requests"
                    description="Requests to join your private events will appear here."
                />

            ) : (

                requests.map((request) => (

                    <div className="event-request-card" key={request._id}>

                        <div className="request-user">

                            <div className="request-avatar">
                                {request.user.avatar ? (
                                    <img
                                        src={request.user.avatar}
                                        alt={request.user.fullName}
                                    />
                                ) : (
                                    request.user.username.charAt(0).toUpperCase()
                                )}
                            </div>

                            <div className="request-user-info">
                                <h3>{request.user.fullName}</h3>
                                <p>@{request.user.username}</p>
                            </div>

                            <span className="request-status">
                                {request.status}
                            </span>

                        </div>

                        <div className="request-event-info">

                            <span className="request-label">
                                REQUESTED EVENT
                            </span>

                            <h2>{request.event.title}</h2>

                            <p>
                                Requested on{" "}
                                {new Date(request.createdAt).toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric"
                                })}
                            </p>

                        </div>

                        <div className="request-actions">

                            <button
                                className="reject-request-button"
                                onClick={() => handleUpdateStatus(request._id, "Rejected")}
                            >
                                <FontAwesomeIcon icon={faXmark} />
                                Reject
                            </button>

                            <button
                                className="approve-request-button"
                                onClick={() => handleUpdateStatus(request._id, "Approved")}
                            >
                                <FontAwesomeIcon icon={faCheck} />
                                Approve
                            </button>

                        </div>

                    </div>

                ))

            )}

        </div>
    );
}

export default EventRequests;
