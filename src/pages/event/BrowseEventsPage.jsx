import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getEvents } from '../../services/eventService';
import './BrowseEventsPage.css';

function getEventCategories(event) {
  const categories = Array.isArray(event.category) ? event.category : [event.category];
  const names = categories
    .map((category) => (typeof category === 'string'
      ? category
      : category?.name || category?.title))
    .filter(Boolean);

  return [...names, ...(Array.isArray(event.activity) ? event.activity : [])];
}

function formatDate(date) {
  if (!date) return 'Date to be announced';

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return 'Date to be announced';

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parsedDate);
}

function formatPrice(event) {
  if (!event.isPaid) return 'Free';
  if (typeof event.price !== 'number') return 'Price unavailable';
  if (event.price === 0) return 'Free';

  return `BHD ${event.price.toFixed(2)}`;
}

function BrowseEventsPage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;

    getEvents()
      .then((results) => {
        if (isCurrent) setEvents(Array.isArray(results) ? results : []);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(
            requestError?.response?.data?.message
              || requestError?.message
              || 'Unable to load events.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const visibleEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events
      .filter((event) => event.isPublic !== false)
      .filter((event) => {
        if (!query) return true;

        const searchableText = [
          event.title,
          event.descreption,
          event.location?.address,
          ...getEventCategories(event),
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(query);
      })
      .sort((first, second) => (
        new Date(first.startDate || 0) - new Date(second.startDate || 0)
      ));
  }, [events, search]);

  return (
    <main className="browse-events">
      <header className="browse-events__hero">
        <div className="browse-events__hero-copy">
          <span className="browse-events__eyebrow">GOOD THINGS HAPPEN TOGETHER</span>
          <h1>Find your people.</h1>
          <p>Discover local gatherings, try something new, and make room for a little more connection.</p>
        </div>
        <Link className="browse-events__create-link" to="/event/create">
          Host an event <span aria-hidden="true">↗</span>
        </Link>
        <span className="browse-events__hero-orb" aria-hidden="true" />
      </header>

      <section className="browse-events__listing" aria-labelledby="events-heading">
        <div className="browse-events__section-heading">
          <div>
            <span className="browse-events__eyebrow">OUT THERE, HAPPENING SOON</span>
            <h2 id="events-heading">Explore events</h2>
          </div>
          {!isLoading && !error && (
            <p>{visibleEvents.length} {visibleEvents.length === 1 ? 'event' : 'events'}</p>
          )}
        </div>

        <label className="browse-events__search">
          <span aria-hidden="true">⌕</span>
          <span className="browse-events__visually-hidden">Search events</span>
          <input
            type="search"
            placeholder="Search events, activities, or places"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        {isLoading && (
          <p className="browse-events__message" role="status">Finding events for you…</p>
        )}
        {!isLoading && error && (
          <p className="browse-events__message browse-events__message--error" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && visibleEvents.length === 0 && (
          <div className="browse-events__empty">
            <span aria-hidden="true">✳</span>
            <h3>No events found just yet</h3>
            <p>Try another search, or be the first to bring people together.</p>
            <Link to="/event/create">Create an event</Link>
          </div>
        )}

        {!isLoading && !error && visibleEvents.length > 0 && (
          <div className="browse-events__grid">
            {visibleEvents.map((event, index) => {
              return (
                <article className="browse-event-card" key={event._id || event.id || event.title}>
                  <div className={`browse-event-card__art browse-event-card__art--${index % 4}`}>
                    {event.image && (
                      <img src={event.image} alt="" loading="lazy" />
                    )}
                    <span className="browse-event-card__art-mark" aria-hidden="true">
                      {['✳', '◌', '✦', '〰'][index % 4]}
                    </span>
                  </div>
                  <div className="browse-event-card__body">
                    <div className="browse-event-card__meta">
                      <span>{formatDate(event.startDate)}</span>
                      <span>{formatPrice(event)}</span>
                    </div>
                    <h3>{event.title}</h3>
                    <p className="browse-event-card__description">
                      {event.descreption || 'Come along and meet your community.'}
                    </p>
                    <div className="browse-event-card__footer">
                      <span>
                        <span aria-hidden="true">⌖ </span>
                        {event.location?.address || 'Location shared after booking'}
                      </span>
                      {event.capacity && <span>{event.capacity} spots</span>}
                    </div>
                    <Link
                      className="browse-event-card__details-link"
                      to={`/event/${event._id || event.id}`}
                    >
                      View event details <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default BrowseEventsPage;
