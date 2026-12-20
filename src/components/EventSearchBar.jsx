import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faMagnifyingGlass,faXmark} from "@fortawesome/free-solid-svg-icons";

import "../style/EventSearchBar.css";

function EventSearchBar({ search, setSearch }) {

    return (
        <div className="event-search-bar">

            <FontAwesomeIcon icon={faMagnifyingGlass} />

            <input
                type="text"
                placeholder="Search events or places..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
                <button
                    onClick={() => setSearch("")}
                    className="clear-search-button"
                    aria-label="Clear search"
                >
                    <FontAwesomeIcon icon={faXmark} />
                </button>
            )}

        </div>
    );
}

export default EventSearchBar;