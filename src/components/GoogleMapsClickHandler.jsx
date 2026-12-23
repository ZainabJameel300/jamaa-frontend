import { useMapEvents } from "react-leaflet";

function GoogleMapsClickHandler({ coordinates }) {
    useMapEvents({
        click() {
            const [latitude, longitude] = coordinates.map(Number);
            if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

            const query = encodeURIComponent(`${latitude},${longitude}`);
            window.open(
                `https://www.google.com/maps/search/?api=1&query=${query}`,
                "_blank",
                "noopener,noreferrer"
            );
        }
    });

    return null;
}

export default GoogleMapsClickHandler;
