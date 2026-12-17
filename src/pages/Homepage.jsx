import { useState, useEffect } from "react";
import EventMap from "../components/EventMap";
import { getAllEvents } from "../services/eventService";
import "../style/Homepage.css";

function Homepage() {

    const [events, setEvents] = useState([]);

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

    console.log(events);

    return (
        <section className="homepage">
            <EventMap events={events} />
        </section>
    );
}

export default Homepage;