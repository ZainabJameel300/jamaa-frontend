import { useState, useEffect } from "react";
import { getMyEvents } from "../services/eventService";
import { faCalendarDays } from "@fortawesome/free-solid-svg-icons";
import { SkeletonWrapper } from "react-skeletonify";
import MyEventCard from "./MyEventCard";
import EventRequests from "./EventRequests";
import EmptyState from "./EmptyState";
import Skeleton from "./Skeleton";

function OrganizerProfile() {

    const [activeTab, setActiveTab] = useState("My Events");
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadEvents() {
        try {
            setLoading(true);
            setError("");

            const response = await getMyEvents();
            setEvents(response);

        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Unable to load events.");

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEvents();
    }, []);

    return (
        <div className="profile-bottom">

            <div className="profile-tabs">

                <button
                    className={activeTab === "My Events" ? "active" : ""}
                    onClick={() => setActiveTab("My Events")}
                >
                    My Events
                </button>

                <button
                    className={activeTab === "Event Requests" ? "active" : ""}
                    onClick={() => setActiveTab("Event Requests")}
                >
                    Event Requests
                </button>

            </div>

            {activeTab === "My Events" && (
                <div className="my-events-list">

                    {loading ? (
                        <>
                            <span className="skeleton-loading-label" role="status">Loading your events.</span>
                            {[1, 2].map((row) => (
                                <div className="my-event-card" key={row} aria-hidden="true">
                                    <Skeleton className="my-event-image" />
                                    <div className="my-event-information skeleton-stack">
                                        <Skeleton width="68%" height={24} />
                                        <Skeleton width="48%" height={14} />
                                    </div>
                                </div>
                            ))}
                        </>

                    ) : error ? (

                        <p className="error">{error}</p>

                    ) : events.length === 0 ? (

                        <EmptyState
                            icon={faCalendarDays}
                            title="No events yet"
                            description="Events you create will appear here."
                        />

                    ) : (

                        events.map((event) => (
                            <MyEventCard
                                key={event._id}
                                event={event}
                                loadEvents={loadEvents}
                            />
                        ))

                    )}

                </div>
            )}

            {activeTab === "Event Requests" && (
                <EventRequests />
            )}

        </div>
    );
}
export default OrganizerProfile;
