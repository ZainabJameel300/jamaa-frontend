import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import EventMap from "../components/EventMap";
import EventSidePanel from "../components/EventSidePanel";
import EventSearchBar from "../components/EventSearchBar";
import CategoryFilter from "../components/CategoryFilter";
import { getAllEvents } from "../services/eventService";
import { calculatePersonalityMatch } from "../../utils/personalityMatch";

import "../style/Homepage.css";

function Homepage() {

    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");

    useEffect(() => {

        let ignore = false;

        async function loadEvents() {
            try {
                const response = await getAllEvents(search, selectedCategory);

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

    }, [search, selectedCategory]);

    function handleSearch(value) {
        setSearch(value);
        setSelectedEvent(null);
    }

    function handleCategoryChange(categoryId) {
        setSelectedCategory(categoryId);
        setSelectedEvent(null);
    }

   return (
    <section className="homepage">

        <div className="homepage-map-container">

            {selectedEvent && (
                <EventSidePanel
                    event={selectedEvent}
                    match={calculatePersonalityMatch(user, selectedEvent)}
                    onClose={() => setSelectedEvent(null)}
                />
            )}

            <div className="homepage-map-content">

                <EventMap
                    events={events}
                    onEventSelect={setSelectedEvent}
                />

                <div className="homepage-filters">

                    <EventSearchBar
                        search={search}
                        setSearch={handleSearch}
                    />

                    <CategoryFilter
                        selectedCategory={selectedCategory}
                        setSelectedCategory={handleCategoryChange}
                    />

                </div>

            </div>

        </div>

    </section>
);
}

export default Homepage;