import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getEvents } from '../../services/eventService';
import EventSearchBar from '../../components/EventSearchBar';
import CategoryFilter from '../../components/CategoryFilter';
import Skeleton from '../../components/Skeleton';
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

function eventMatchesCategory(event, selectedCategory) {
  if (!selectedCategory) return true;

  const categories = Array.isArray(event.category) ? event.category : [event.category];

  return categories.some((category) => (
    typeof category === 'string'
      ? category === selectedCategory
      : (category?._id || category?.id) === selectedCategory
  ));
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
  const [selectedCategory, setSelectedCategory] = useState('');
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
      .filter((event) => {
        if (!eventMatchesCategory(event, selectedCategory)) return false;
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
  }, [events, search, selectedCategory]);

  return (
    <main className="browse-events">


      <section className="browse-events__listing" aria-labelledby="events-heading">
        <div className="browse-events__section-heading">
          <div>
            {/* <span className="browse-events__eyebrow">OUT THERE, HAPPENING SOON</span> */}
            <h1 id="events-heading">Explore events</h1>
          </div>
          {!isLoading && !error && (
            <p>{visibleEvents.length} {visibleEvents.length === 1 ? 'event' : 'events'}</p>
          )}
        </div>

        <div className="browse-events__filters">
          <EventSearchBar search={search} setSearch={setSearch} />
          <CategoryFilter
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        </div>

        {isLoading && (
          <div role="status">
            <span className="skeleton-loading-label">Loading events.</span>
            <div className="browse-events__grid" aria-hidden="true">
              {[1, 2, 3].map((card) => (
                <div className="browse-event-card browse-event-card--skeleton" key={card}>
                  <Skeleton className="browse-event-card__art" />
                  <div className="browse-event-card__body browse-event-card__body--skeleton">
                    <div className="browse-event-card__meta">
                      <Skeleton width="32%" height={12} />
                      <Skeleton width="18%" height={12} />
                    </div>
                    <Skeleton width="65%" height={21} />
                    <Skeleton width="100%" height={14} />
                    <Skeleton width="78%" height={14} />
                    <Skeleton width="42%" height={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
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
