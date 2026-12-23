import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faEllipsis,faImage,faPen,faTrash,faComment} from "@fortawesome/free-solid-svg-icons";
import { deleteEvent } from "../services/eventService";
import { getOrCreateRoom } from "../services/chat";
import { useNavigate } from "react-router";
import "../style/MyEventCard.css";

function MyEventCard({ event, loadEvents }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function handleDeleteEvent() {
    await deleteEvent(event._id);
    loadEvents();
  }

  async function handleChat() {
    try {
      const room = await getOrCreateRoom(event._id);
      navigate(`/chat/${room._id}`);
    } catch (err) {
      console.log(err);
      alert("Unable to open chat.");
    }
  }

  return (
    <div className="my-event-card">
      <div className="my-event-image">
        {event.image ? (
          <img src={event.image} alt={event.title} />
        ) : (
          <FontAwesomeIcon icon={faImage} />
        )}
      </div>

      <div className="my-event-information">
        <h2>{event.title}</h2>

        <p>
          {new Date(event.startDate).toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
          })}
          {" · "}
          {event.startTime}
          {" / "}
          {event.location?.address}
        </p>
      </div>

      <div className="my-event-actions">

        <button
          className="my-event-chat-button"
          onClick={handleChat}
        >
          <FontAwesomeIcon icon={faComment} />
          Chat
        </button>

        <div className="my-event-menu-container">
          <button
            className="my-event-menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
          >
            <FontAwesomeIcon icon={faEllipsis} />
          </button>

          {isMenuOpen && (
            <div className="my-event-dropdown">
              <button
                onClick={() => navigate(`/event/${event._id}/edit`)}
              >
                <FontAwesomeIcon icon={faPen} />
                Edit
              </button>

              <button
                className="delete-event-button"
                onClick={handleDeleteEvent}
              >
                <FontAwesomeIcon icon={faTrash} />
                Delete
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default MyEventCard;