import { useEffect, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './CreateEventPage.css';

const initialMapPosition = [26.2154, 50.5832];
const eventMapMarker = L.divIcon({
  className: 'create-event__map-marker-icon',
  html: '<span class="create-event__map-marker"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function MapClickHandler({ onLocationChange }) {
  useMapEvents({
    click(event) {
      onLocationChange([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

function MapViewport({ center }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);

  return null;
}

function CreateEventPage() {
  const [markerPosition, setMarkerPosition] = useState(initialMapPosition);
  const [mapCenter, setMapCenter] = useState(initialMapPosition);
  const [locationMessage, setLocationMessage] = useState('');

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage('Location is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = [coords.latitude, coords.longitude];
        setMarkerPosition(position);
        setMapCenter(position);
        setLocationMessage('');
      },
      (error) => {
        setLocationMessage(error.message || 'Unable to retrieve your location.');
      },
    );
  };

  return (
    <main className="create-event">
      <header className="create-event__header">
        <h1>Create Event</h1>
        <p>Give people a reason to get together.</p>
      </header>

      <section className="create-event__card" aria-labelledby="event-details-heading">
        <h2 id="event-details-heading">Event details</h2>
        <form className="create-event__form">
          <div className="create-event__field">
            <label htmlFor="event-title">Event title</label>
            <input
              id="event-title"
              name="title"
              type="text"
              placeholder="e.g. Clay & Conversations"
            />
          </div>

          <div className="create-event__field">
            <label htmlFor="event-description">Description</label>
            <textarea
              id="event-description"
              name="description"
              placeholder="What will guests do? What should they bring?"
              rows="4"
            />
          </div>

          <div className="create-event__options">
            <div className="create-event__field">
              <label htmlFor="event-capacity">Capacity</label>
              <input
                id="event-capacity"
                name="capacity"
                type="number"
                min="1"
                placeholder="Number of guests"
              />
            </div>

            <fieldset className="create-event__visibility">
              <legend>Visibility</legend>
              <div className="create-event__visibility-options">
                <label className="create-event__visibility-option">
                  <input type="radio" name="visibility" value="public" defaultChecked />
                  <span>Public</span>
                </label>
                <label className="create-event__visibility-option">
                  <input type="radio" name="visibility" value="private" />
                  <span>Private</span>
                </label>
              </div>
            </fieldset>
          </div>
        </form>
      </section>

      <section className="create-event__schedule-card" aria-labelledby="schedule-heading">
        <h2 id="schedule-heading">Schedule &amp; location</h2>
        <div className="create-event__schedule-fields">
          <div className="create-event__field">
            <label htmlFor="event-start-date">Start date</label>
            <input id="event-start-date" name="startDate" type="date" />
          </div>
          <div className="create-event__field">
            <label htmlFor="event-start-time">Start time</label>
            <input id="event-start-time" name="startTime" type="time" />
          </div>
          <div className="create-event__field">
            <label htmlFor="event-end-date">End date</label>
            <input id="event-end-date" name="endDate" type="date" />
          </div>
          <div className="create-event__field">
            <label htmlFor="event-end-time">End time</label>
            <input id="event-end-time" name="endTime" type="time" />
          </div>
        </div>

        <div className="create-event__map-wrap" aria-label="Select event location on the map">
          <MapContainer
            center={initialMapPosition}
            zoom={15}
            scrollWheelZoom
            className="create-event__map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapViewport center={mapCenter} />
            <MapClickHandler onLocationChange={setMarkerPosition} />
            <Marker position={markerPosition} icon={eventMapMarker} />
          </MapContainer>
          <button
            className="create-event__locate-button"
            type="button"
            onClick={useMyLocation}
          >
            <span className="create-event__locate-icon" aria-hidden="true" />
            Use my location
          </button>
        </div>
        {locationMessage && (
          <p className="create-event__location-message" role="status">
            {locationMessage}
          </p>
        )}
      </section>
    </main>
  );
}

export default CreateEventPage;
