import { useEffect, useState } from 'react';
import L from 'leaflet';
import { Link, useParams } from 'react-router';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getEvents } from '../../services/eventService';
import './EventDetailsPage.css';

const eventMapMarker = L.divIcon({
  className: 'event-details__map-marker-icon',
  html: '<span class="event-details__map-marker"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function formatDate(date) {
  if (!date) return null;

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return null;

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsedDate);
}

function formatTime(time) {
  if (!time || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) return time || null;

  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function getCoordinates(event) {
  const rawLatitude = event.location?.latitude ?? event.latitude;
  const rawLongitude = event.location?.longitude ?? event.longitude;
  if (rawLatitude === null || rawLatitude === '' || rawLongitude === null || rawLongitude === '') {
    return null;
  }

  const latitude = Number(rawLatitude);
  const longitude = Number(rawLongitude);

  if (
    !Number.isFinite(latitude)
    || !Number.isFinite(longitude)
    || latitude < -90
    || latitude > 90
    || longitude < -180
    || longitude > 180
  ) {
    return null;
  }

  return [latitude, longitude];
}

function EventDetailsPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;

    getEvents()
      .then((events) => {
        const foundEvent = Array.isArray(events)
          ? events.find((item) => (item._id || item.id) === eventId && item.isPublic !== false)
          : null;

        if (isCurrent) setEvent(foundEvent || null);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(
            requestError?.response?.data?.message
              || requestError?.message
              || 'Unable to load this event.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [eventId]);

  if (isLoading) {
    return (
      <main className="event-details event-details--state">
        <p role="status">Loading event details…</p>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="event-details event-details--state">
        <Link className="event-details__back" to="/event">← Back to events</Link>
        <div className="event-details__notice" role={error ? 'alert' : 'status'}>
          <h1>{error ? 'We couldn’t load this event' : 'Event not found'}</h1>
          <p>{error || 'This event may have been removed or is no longer public.'}</p>
          <Link to="/event">Browse all events</Link>
        </div>
      </main>
    );
  }

  const organizer = event.organizer;
  const organizerName = organizer?.fullName || organizer?.username || 'Community host';
  const organizerInitial = organizerName.charAt(0).toUpperCase();
  const coordinates = getCoordinates(event);
  const startDate = formatDate(event.startDate);
  const endDate = formatDate(event.endDate);
  const timeRange = [formatTime(event.startTime), formatTime(event.endTime)]
    .filter(Boolean)
    .join(' – ');
  const dateRange = startDate && endDate && startDate !== endDate
    ? `${startDate} – ${endDate}`
    : startDate || endDate;
  const activities = Array.isArray(event.activity)
    ? event.activity.filter((activity) => typeof activity === 'string' && activity.trim())
    : [];
  const address = event.location?.address;

  return (
    <main className="event-details">
      <Link className="event-details__back" to="/event">← Back to events</Link>

      <div className="event-details__hero">
        {event.image && (
          <img
            src={event.image}
            alt=""
            onError={(imageEvent) => {
              imageEvent.currentTarget.style.display = 'none';
            }}
          />
        )}
      </div>

      <article className="event-details__content">
        <header className="event-details__header">
          <h1>{event.title}</h1>
          <p>Hosted by {organizerName}</p>
          {(dateRange || timeRange || !event.isPaid || typeof event.price === 'number') && (
            <div className="event-details__summary">
              {dateRange && <span>{dateRange}</span>}
              {timeRange && <span>{timeRange}</span>}
              <span>
                {!event.isPaid || event.price === 0
                  ? 'Free'
                  : typeof event.price === 'number'
                    ? `BHD ${event.price.toFixed(2)}`
                    : 'Paid event'}
              </span>
            </div>
          )}
        </header>

        <section className="event-details__section" aria-labelledby="event-about-heading">
          <h2 id="event-about-heading">About this event</h2>
          <p>{event.descreption || 'More details about this event will be shared soon.'}</p>
        </section>

        {activities.length > 0 && (
          <section className="event-details__section" aria-labelledby="event-activities-heading">
            <h2 id="event-activities-heading">Activities</h2>
            <ul className="event-details__activities">
              {activities.map((activity, index) => (
                <li key={`${activity}-${index}`}>{activity}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="event-details__section" aria-labelledby="event-location-heading">
          <h2 id="event-location-heading">Location</h2>
          {address && <p className="event-details__address">{address}</p>}
          {coordinates ? (
            <div className="event-details__map">
              <MapContainer
                center={coordinates}
                zoom={15}
                scrollWheelZoom={false}
                className="event-details__map-canvas"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={coordinates} icon={eventMapMarker} />
              </MapContainer>
            </div>
          ) : (
            <div className="event-details__map event-details__map--empty">
              Location details haven’t been added yet.
            </div>
          )}
        </section>

        <section className="event-details__organizer" aria-label="About the organizer">
          {organizer?.avatar ? (
            <img src={organizer.avatar} alt="" />
          ) : (
            <span className="event-details__organizer-initial" aria-hidden="true">
              {organizerInitial}
            </span>
          )}
          <div>
            <h2>{organizerName}</h2>
            <p>{organizer?.bio || 'This is where the organizer bio will go.'}</p>
          </div>
        </section>
      </article>
    </main>
  );
}

export default EventDetailsPage;
