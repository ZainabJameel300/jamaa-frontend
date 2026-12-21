import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faXmark,faImage,faLocationDot,faCalendarDays,faClock,faUsers,faArrowRight,faLock,faGlobe} from "@fortawesome/free-solid-svg-icons";
import { getMatchColor } from "../../utils/personalityMatch";
import "../style/EventSidePanel.css";

function EventSidePanel({ event, match, onClose, closeButtonRef }) {

    return (
        <div className="event-side-panel">

            <button
                className="event-panel-close"
                ref={closeButtonRef}
                onClick={onClose}
                aria-label="Close event panel"
            >
                <FontAwesomeIcon icon={faXmark} />
            </button>

            <div className="event-panel-image">
                {event.image ? (
                    <img src={event.image} alt={event.title} />
                ) : (
                    <FontAwesomeIcon icon={faImage} />
                )}
            </div>

            <div className="event-panel-content">

                <div className="event-panel-top">

                    {match !== null && (
                        <span
                            className="event-panel-match"
                            style={{ color: getMatchColor(match) }}
                        >
                            {match}% Personality Match
                        </span>
                    )}

                    <span className="event-panel-price">
                        {event.isPaid ? `${event.price} BHD` : "Free"}
                    </span>

                </div>

                <h2>{event.title}</h2>

                <p className="event-panel-organizer">
                    Hosted by {event.organizer?.fullName}
                </p>

                <div className="event-panel-pills">
                    {event.category?.map(category => (
                        <span key={category._id}>
                            {category.category}
                        </span>
                    ))}
                </div>

                <div className="event-panel-section">

                    <h3>About this event</h3>

                    <p className="event-panel-description">
                        {event.descreption}
                    </p>

                </div>

                <div className="event-panel-section">

                    <h3>Event Information</h3>

                    <div className="event-panel-info">

                        <div>
                            <FontAwesomeIcon icon={faLocationDot} />
                            <span>{event.location?.address}</span>
                        </div>

                        <div>
                            <FontAwesomeIcon icon={faCalendarDays} />
                            <span>
                                {new Date(event.startDate).toLocaleDateString(
                                    "en-GB",
                                    {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric"
                                    }
                                )}
                            </span>
                        </div>

                        <div>
                            <FontAwesomeIcon icon={faClock} />
                            <span>
                                {event.startTime} - {event.endTime}
                            </span>
                        </div>

                        <div>
                            <FontAwesomeIcon icon={faUsers} />
                            <span>Capacity: {event.capacity} people</span>
                        </div>

                        <div>
                            <FontAwesomeIcon
                                icon={event.isPublic ? faGlobe : faLock}
                            />
                            <span>
                                {event.isPublic ? "Public Event" : "Private Event"}
                            </span>
                        </div>

                    </div>

                </div>

                <div className="event-panel-section">

                    <h3>Activities</h3>

                    <div className="event-panel-pills">
                        {event.activity?.map((activity, index) => (
                            <span key={index}>
                                {activity}
                            </span>
                        ))}
                    </div>

                </div>

                <Link
                    to={`/event/${event._id}`}
                    className="event-panel-button"
                >
                    View Event Details
                    <FontAwesomeIcon icon={faArrowRight} />
                </Link>

            </div>

        </div>
    );
}

export default EventSidePanel;
