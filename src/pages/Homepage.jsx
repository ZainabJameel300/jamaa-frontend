import { useState, useEffect, useRef } from "react";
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
    const [panelOpen, setPanelOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const mapContentRef = useRef(null);
    const closePanelButtonRef = useRef(null);

    useEffect(() => {
        if (panelOpen) closePanelButtonRef.current?.focus({ preventScroll: true });
    }, [panelOpen, selectedEvent]);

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
        setPanelOpen(false);
    }

    function handleCategoryChange(categoryId) {
        setSelectedCategory(categoryId);
        setPanelOpen(false);
    }

    function handleEventSelect(event) {
        setSelectedEvent(event);
        setPanelOpen(true);
    }

    function closePanel() {
        setPanelOpen(false);
        mapContentRef.current?.focus({ preventScroll: true });
    }

    function handleKeyDown(event) {
        if (event.key === "Escape" && panelOpen) {
            event.preventDefault();
            closePanel();
        }
    }

    return (
        <section className="homepage" onKeyDown={handleKeyDown}>
            <div className="homepage-map-container">
                <div className="homepage-map-content" ref={mapContentRef} tabIndex={-1}>
                    <EventMap events={events} onEventSelect={handleEventSelect} />
                        <div className={`homepage-filters${panelOpen ? " is-panel-open" : ""}`}>
                        <EventSearchBar search={search} setSearch={handleSearch} />
                        <CategoryFilter
                            selectedCategory={selectedCategory}
                            setSelectedCategory={handleCategoryChange}
                        />
                    </div>
                </div>

                <div
                    className={`homepage-event-overlay${panelOpen ? " is-open" : ""}`}
                    inert={!panelOpen}
                >
                    {selectedEvent && (
                        <EventSidePanel
                            key={selectedEvent._id}
                            event={selectedEvent}
                            match={calculatePersonalityMatch(user, selectedEvent)}
                            onClose={closePanel}
                            closeButtonRef={closePanelButtonRef}
                        />
                    )}
                </div>
            </div>
        </section>
    );
}

export default Homepage;
