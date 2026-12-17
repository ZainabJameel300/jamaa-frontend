import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import EventMap from "../components/EventMap";
import EventPreviewCard from "../components/EventPreviewCard";
import EventSearchBar from "../components/EventSearchBar";
import { getAllEvents } from "../services/eventService";
import { calculatePersonalityMatch } from "../../utils/personalityMatch";

import "../style/Homepage.css";

function Homepage() {

    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {

        let ignore = false;

        async function loadEvents() {
            try {
                const response = await getAllEvents(search);

                if (!ignore) {
                    setEvents(response);
                }

            } catch (err) {
                console.log(err);
            }
        }

        const timeout = setTimeout(loadEvents, 300);

        return () => {
            clearTimeout(timeout);
            ignore = true;
        };

    }, [search]);

    function handleSearch(value) {
        setSearch(value);
        setSelectedEvent(null);
    }

    return (
        <section className="homepage">

            <EventMap
                events={events}
                onEventSelect={setSelectedEvent}
            />

            <div className="homepage-filters">

                <EventSearchBar
                    search={search}
                    setSearch={handleSearch}
                />

            </div>

            {selectedEvent && (
                <div className="event-preview-container">

                    <EventPreviewCard
                        event={selectedEvent}
                        match={calculatePersonalityMatch(user, selectedEvent)}
                        onClose={() => setSelectedEvent(null)}
                    />

                </div>
            )}

        </section>
    );
}

export default Homepage;