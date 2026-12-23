import { useEffect, useState } from 'react';
import L from 'leaflet';
import { Link, useNavigate, useParams } from 'react-router';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getEvents } from '../../services/eventService';
import { createBooking, myBookings } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import GoogleMapsClickHandler from '../../components/GoogleMapsClickHandler';
import Skeleton from '../../components/Skeleton';
import { calculatePersonalityMatch } from '../../../utils/personalityMatch';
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

function getCategoryNames(categories) {
  const categoryList = Array.isArray(categories) ? categories : [categories];

  return categoryList
    .map((category) => {
      if (typeof category === 'string') return category.trim();
      return category?.category || category?.name || category?.title || '';
    })
    .filter((category, index, names) => (
      typeof category === 'string'
      && category.trim()
      && names.findIndex((name) => name.trim().toLowerCase() === category.trim().toLowerCase()) === index
    ));
}

function getPersonalityValue(value, fallback = 50) {
  const number = Number(value);
  return Number.isFinite(number)
    ? Math.min(100, Math.max(0, number))
    : fallback;
}

function EventDetailsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingCheck, setBookingCheck] = useState(null);
  const userId = user?._id || user?.id;

  useEffect(() => {
    let isCurrent = true;

    getEvents()
      .then((events) => {
        const foundEvent = Array.isArray(events)
            ? events.find((item) => (item._id || item.id) === eventId)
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

  useEffect(() => {
    if (!userId || !eventId) return undefined;

    let isCurrent = true;
    const key = `${userId}:${eventId}`;

    myBookings()
      .then((bookings) => {
        const foundBooking = Array.isArray(bookings)
          ? bookings.find((booking) => {
            const bookedEventId = booking.event?._id || booking.event?.id || booking.event;
            return bookedEventId === eventId
              && ['Pending', 'Approved', 'Payment Pending'].includes(booking.status);
          })
          : null;

        if (isCurrent) {
          setBookingCheck({ key, booking: foundBooking || null, error: '' });
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setBookingCheck({
            key,
            booking: null,
            error: requestError?.response?.data?.message
              || requestError?.message
              || 'Unable to check your booking status.',
          });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [eventId, userId]);

  if (isLoading) {
    return (
      <main className="event-details">
        <span className="skeleton-loading-label" role="status">Loading event details.</span>
        <Link className="event-details__back" to="/event">← Back to events</Link>
        <Skeleton className="event-details__hero event-details__hero--skeleton" />
        <div className="event-details__layout">
          <div className="event-details__header skeleton-stack">
            <Skeleton width="70%" height={46} />
            <Skeleton width="38%" height={15} />
            <Skeleton width="100%" height={14} />
            <Skeleton width="82%" height={14} />
          </div>
          <div className="event-details__booking skeleton-stack">
            <Skeleton width="46%" height={14} />
            <Skeleton width="32%" height={30} />
            <Skeleton width="100%" height={100} />
          </div>
        </div>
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
  const categories = getCategoryNames(event.category);
  const address = event.location?.address;
  const personalityMatch = calculatePersonalityMatch(user, event);
  const personalityTraits = [
    { label: 'Adventurous', key: 'adventurous' },
    { label: 'Social', key: 'social' },
    { label: 'Creative', key: 'creative' },
    { label: 'Energetic', key: 'energetic' },
  ];
  const ringValue = personalityMatch ?? 0;
  const bookingCheckKey = `${userId || ''}:${eventId}`;
  const activeBooking = bookingCheck?.key === bookingCheckKey ? bookingCheck.booking : null;
  const isCheckingBooking = Boolean(userId) && bookingCheck?.key !== bookingCheckKey;
  const bookingMessage = bookingError
    || (bookingCheck?.key === bookingCheckKey ? bookingCheck.error : '');
  const isOrganizer = (event.organizer?._id || event.organizer) === userId;

  async function handleBooking() {
    if (!user) {
      navigate('/sign-in');
      return;
    }

    const paymentTab = window.open('', '_blank');
    if (paymentTab) paymentTab.opener = null;

    setBookingError('');
    setIsBooking(true);

    try {
      const booking = await createBooking(event._id || event.id, {});
      if (booking?.payment_required) {
        if (!booking.payment_url) {
          throw new Error('Payment started, but the checkout page could not be opened.');
        }
        if (paymentTab) {
          if (!booking.booking_id) {
            throw new Error('Booking was created, but the ticket could not be opened.');
          }
          paymentTab.location.assign(booking.payment_url);
          navigate(`/tickets/${booking.booking_id}`);
        } else {
          window.location.assign(booking.payment_url);
        }
        return;
      }

      if (paymentTab) paymentTab.close();

      if (!booking?._id) {
        throw new Error('Booking was created, but the ticket could not be opened.');
      }
      navigate(`/tickets/${booking._id}`);
    } catch (requestError) {
      if (paymentTab && !paymentTab.closed) paymentTab.close();
      setBookingError(
        requestError?.response?.data?.message
          || requestError?.message
          || 'Unable to book this event.',
      );
    } finally {
      setIsBooking(false);
    }
  }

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

      <div className="event-details__layout">
        <article className="event-details__content">
        <header className="event-details__header">
          <h1>{event.title}</h1>
          {/* <p>Hosted by {organizerName}</p> */}
          {(dateRange || timeRange || !event.isPaid || typeof event.price === 'number') && (
            <><div className="event-details__summary">
              {dateRange && <span>{dateRange}</span>}
              {timeRange && <span>{timeRange}</span>}
              <span>
                {!event.isPaid || event.price === 0
                  ? 'Free'
                  : typeof event.price === 'number'
                    ? `BHD ${event.price.toFixed(2)}`
                    : 'Paid event'}
              </span>
              
            </div><div className="event-details__categories">
                {categories.map((category, index) => (
                  <span key={`${category}-${index}`}>{category}</span>
                ))}
              </div></>
            
          )}
        </header>



        <section className="event-details__section" aria-labelledby="event-about-heading">
          <h2 id="event-about-heading">About this event</h2>
          <p>{event.descreption || 'More details about this event will be shared soon.'}</p>
        </section>

        

        {activities.length > 0 && (
          <section className="event-details__section" aria-labelledby="event-activities-heading">
            <h2 id="event-activities-heading">Activities</h2>
            <div className="event-details__activities">
              {activities.map((activity, index) => (
                <span key={`${activity}-${index}`}>{activity}</span>
              ))}
            </div>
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
                <GoogleMapsClickHandler coordinates={coordinates} />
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

        <div className="event-details__sidebar">
          <aside className="event-details__match" aria-labelledby="personality-match-heading">
            <h2 id="personality-match-heading">Your Personality Match</h2>
            <div className="event-details__match-intro">
              <div
                className="event-details__match-ring"
                style={{ '--match-value': `${ringValue * 3.6}deg` }}
                aria-label={`${ringValue}% personality match`}
              >
                <span>{ringValue}%</span>
              </div>
              <p>
                {personalityMatch === null
                  ? 'Sign in to see how well this event matches your personality!'
                  : 'This event is a great match for your personality!'}
              </p>
            </div>

            <div className="event-details__match-legend" aria-label="Personality match legend">
              <span><i className="event-details__legend-user" />Your Personality</span>
              <span><i className="event-details__legend-event" />Event Personality</span>
            </div>

            <div className="event-details__traits">
              {personalityTraits.map(({ label, key }) => {
                const userValue = getPersonalityValue(user?.[key]);
                const eventValue = getPersonalityValue(event?.[key]);

                return (
                  <div className="event-details__trait" key={key}>
                    <strong>{label}</strong>
                    <div className="event-details__trait-bars">
                      <span style={{ '--trait-width': `${userValue}%` }} />
                      <span style={{ '--trait-width': `${eventValue}%` }} />
                    </div>
                    <div className="event-details__trait-values">
                      <span>{Math.round(userValue)}%</span>
                      <span>{Math.round(eventValue)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          <aside className="event-details__booking" aria-labelledby="booking-heading">
            <p className="event-details__booking-eyebrow" id="booking-heading">Book your spot</p>
            <p className="event-details__booking-price">
              <strong>
                {!event.isPaid || event.price === 0
                  ? 'Free'
                  : typeof event.price === 'number'
                    ? `${event.price} BHD`
                    : 'Price unavailable'}
              </strong>
              {event.isPaid && event.price > 0 && <span>per person</span>}
            </p>

            <div className="event-details__booking-info">
              <div>
                <h3>When</h3>
                <p>{[dateRange, timeRange].filter(Boolean).join(' · ') || 'Date and time to be announced'}</p>
              </div>
              <div>
                <h3>Where</h3>
                <p>{address || 'Location to be announced'}</p>
              </div>
              {event.capacity && (
                <div>
                  <h3>Capacity</h3>
                  <p>{event.capacity} guests</p>
                </div>
              )}
              <div>
                <h3>Event type</h3>
                <p className="event-details__booking-type">
                  <span aria-hidden="true">◎</span> {event.isPublic ? 'Public event' : 'Private event'}
                </p>
                <p className="event-details__booking-confirmation">
                  {event.isPublic
                    ? 'Open to everyone · Instant confirmation'
                    : 'Booking request requires organizer approval'}
                </p>
              </div>
            </div>

            {bookingMessage && (
              <p className="event-details__booking-error" role="alert">{bookingMessage}</p>
            )}
            {!isOrganizer && (
              activeBooking ? (
                <button
                  className="event-details__book-button event-details__book-button--booked"
                  type="button"
                  onClick={() => navigate(`/tickets/${activeBooking._id}`)}
                >
                  {activeBooking.status === 'Payment Pending'
                    ? 'Payment pending · Check status'
                    : 'Already booked · View ticket'}
                  <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button
                  className="event-details__book-button"
                  type="button"
                  onClick={handleBooking}
                  disabled={isBooking || isCheckingBooking}
                >
                  {isBooking
                    ? 'Booking…'
                    : isCheckingBooking
                      ? 'Checking booking…'
                      : user
                        ? event.isPaid && event.price > 0
                          ? 'Pay and book'
                          : 'Book now'
                        : 'Sign in to book'}
                  {!isBooking && !isCheckingBooking && <span aria-hidden="true">→</span>}
                </button>
              )
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

export default EventDetailsPage;
