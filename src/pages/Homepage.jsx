import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

import EventMap from "../components/EventMap";
import EventPreviewCard from "../components/EventPreviewCard";

import { getAllEvents } from "../services/eventService";
import { calculatePersonalityMatch } from "../../utils/personalityMatch";

import "../style/Homepage.css";

function Homepage() {

    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);

    async function loadEvents() {
        try {
            const response = await getAllEvents();
            setEvents(response);
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        loadEvents();
    }, []);

    return (
        <section className="homepage">

            <EventMap
                events={events}
                onEventSelect={setSelectedEvent}
            />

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