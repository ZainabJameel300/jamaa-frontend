import { useState, useEffect } from "react";
import EventMap from "../components/EventMap";
import EventSearchBar from "../components/EventSearchBar";
import CategoryFilter from "../components/CategoryFilter";
import { getAllEvents } from "../services/eventService";

import "../style/Homepage.css";

function Homepage() {

    const [events, setEvents] = useState([]);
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

    return (
        <section className="homepage">

            <EventMap events={events} />

            <div className="homepage-filters">

                <EventSearchBar
                    search={search}
                    setSearch={setSearch}
                />

                <CategoryFilter
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                />

            </div>

        </section>
    );
}

export default Homepage;