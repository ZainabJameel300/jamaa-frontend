import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faLocationDot,faCalendarDays,faClock,faImage,faXmark} from "@fortawesome/free-solid-svg-icons";
import { getMatchColor } from "../../utils/personalityMatch";
import "../style/EventPreviewCard.css";

function EventPreviewCard({ event, match,onClose }) {

    return (
        <div className="event-preview-card">
             <button
            className="event-preview-close"
            onClick={onClose}
            aria-label="Close event preview"
        >
            <FontAwesomeIcon icon={faXmark} />
        </button>

            <div className="event-preview-image">
                {event.image ? (
                    <img src={event.image} alt={event.title} />
                ) : (
                    <FontAwesomeIcon icon={faImage} />
                )}
            </div>

            <div className="event-preview-top">

                {match !== null && (
                    <span
                        className="event-preview-match"
                        style={{ color: getMatchColor(match) }}
                    >
                        {match}% Personality Match
                    </span>
                )}

                <span className="event-preview-price">
                    {event.isPaid ? `${event.price} BHD` : "Free"}
                </span>

            </div>

            <h2>{event.title}</h2>

            <div className="event-preview-info">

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

            </div>


            <div className="event-preview-categories">

                {event.category.map((category) => (
                    <span key={category._id}>
                        {category.category}
                    </span>
                ))}

            </div>

            {/* <p className="event-preview-description">
                {event.descreption}
            </p> */}

            <button
                className="event-preview-button"
                onClick={() => console.log(event._id)}
            >
                View Event Details
            </button>

        </div>
    );
}

export default EventPreviewCard;