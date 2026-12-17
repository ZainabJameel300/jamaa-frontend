import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "../style/EventMap.css";

function EventMap() {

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
        </MapContainer>
    );
}

export default EventMap;