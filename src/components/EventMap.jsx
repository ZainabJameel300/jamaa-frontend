import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import { useAuth } from "../context/AuthContext";
import { calculatePersonalityMatch, getMatchColor } from "../../utils/personalityMatch";
import EventPreviewCard from "./EventPreviewCard";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../style/EventMap.css";

function createMatchIcon(match) {
    const color = getMatchColor(match);

    return L.divIcon({
        className: "custom-event-marker",
        html: `
            <div class="match-marker" style="background-color: ${color}">
                ${match === null ? "•" : `${match}%`}
            </div>
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 24],
        popupAnchor: [0, -24],
    });
}

function EventMap({ events }) {

    const { user } = useAuth();

    const bahrainCenter = [26.0667, 50.5577];

    return (
        <MapContainer
            center={bahrainCenter}
            zoom={11}
            minZoom={9}
            maxZoom={18}
            className="event-map"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {events.map((event) => {
                if (
                    event.location?.latitude == null ||
                    event.location?.longitude == null
                ) {
                    return null;
                }

                const match = calculatePersonalityMatch(user, event);

                return (
                    <Marker
                        key={event._id}
                        position={[
                            event.location.latitude,
                            event.location.longitude
                        ]}
                        icon={createMatchIcon(match)}
                    >

                        <Tooltip
                            direction="top"
                            offset={[0, -30]}
                            opacity={1}
                            className="event-map-tooltip"
                        >
                            <EventPreviewCard
                                event={event}
                                match={match}
                            />
                        </Tooltip>

                    </Marker>
                );
            })}
        </MapContainer>
    );
}

export default EventMap;