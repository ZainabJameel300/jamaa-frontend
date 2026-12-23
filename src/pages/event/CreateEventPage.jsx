import { useEffect, useState } from 'react';
import L from 'leaflet';
import { useNavigate } from 'react-router';
import {MapContainer,Marker,TileLayer,useMap,useMapEvents} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './CreateEventPage.css';
import { analyzeEvent, createEvent } from '../../services/eventService';
import { getAllCategories } from '../../services/categoryService';

const initialMapPosition = [26.2154, 50.5832];

const eventMapMarker = L.divIcon({
    className: 'create-event__map-marker-icon',
    html: '<span class="create-event__map-marker"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
});

const personalityTraits = [
    { id: 'adventurous', left: 'Routine-loving', right: 'Adventurous', value: 74 },
    { id: 'social', left: 'Reserved', right: 'Social', value: 66 },
    { id: 'creative', left: 'Practical', right: 'Creative', value: 81 },
    { id: 'energetic', left: 'Relaxed', right: 'Energetic', value: 59 },
];
const traitIds = personalityTraits.map(({ id }) => id);

function hasValidTraitScores(scores) {
    return scores && traitIds.every((trait) => Number.isFinite(scores[trait]));
}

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

    const navigate = useNavigate();

    const [mapCenter, setMapCenter] = useState(initialMapPosition);
    const [locationMessage, setLocationMessage] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [analyzedDescription, setAnalyzedDescription] = useState('');
    const [analysisError, setAnalysisError] = useState(null);

    const [eventCategories, setEventCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [categoriesError, setCategoriesError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        capacity: '',
        visibility: 'public',
        startDate: '',
        startTime: '',
        endDate: '',
        endTime: '',
        location: initialMapPosition,
        personality: Object.fromEntries(
            personalityTraits.map(({ id, value }) => [id, value])
        ),
        categories: [],
        activities: [''],
        coverImage: null,
        ticketType: 'paid',
        price: '0.00',
    });

    async function loadCategories() {
        try {
            setCategoriesLoading(true);
            setCategoriesError('');

            const response = await getAllCategories();
            setEventCategories(response);

        } catch (err) {
            console.log(err);
            setCategoriesError('Unable to load categories.');

        } finally {
            setCategoriesLoading(false);
        }
    }

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        const description = formData.description.trim();

        if (!description) {
            return undefined;
        }

        let cancelled = false;

        const timeoutId = setTimeout(async () => {
            try {
                const { scores } = await analyzeEvent(description);
                if (!hasValidTraitScores(scores)) {
                    throw new Error('Unable to analyze all event traits.');
                }

                if (!cancelled) {
                    setFormData((current) => ({
                        ...current,
                        personality: {
                            ...current.personality,
                            ...scores,
                        },
                    }));
                    setAnalyzedDescription(description);
                    setAnalysisError(null);
                }
            } catch (analysisError) {
                if (!cancelled) {
                    setAnalysisError({
                        description,
                        message:
                            analysisError?.response?.data?.error ||
                            analysisError?.response?.data?.message ||
                            analysisError?.message ||
                            'Unable to analyze the event description.',
                    });
                }
            }
        }, 600);

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [formData.description]);

    const currentDescription = formData.description.trim();
    const analysisMessage =
        analysisError?.description === currentDescription
            ? analysisError.message
            : '';
    const isAnalyzing = Boolean(
        currentDescription &&
        analyzedDescription !== currentDescription &&
        !analysisMessage
    );

    const handleCoverFile = (file) => {

        if (!file) return;

        if (
            !['image/jpeg', 'image/png'].includes(file.type) ||
            file.size > 10 * 1024 * 1024
        ) {
            setError('Choose a JPG or PNG image up to 10 MB.');
            return;
        }

        setFormData((current) => ({
            ...current,
            coverImage: file
        }));

        setError('');
    };

    const handleChange = (event) => {

        const { name, value, type, checked, files, dataset } = event.target;

        setError('');
        if (name === 'description') {
            setAnalysisError(null);
        }

        if (name === 'coverImage') {
            handleCoverFile(files[0]);
            return;
        }

        if (name === 'categories') {
            setFormData((current) => ({
                ...current,
                categories: checked
                    ? [...current.categories, value]
                    : current.categories.filter(
                        (category) => category !== value
                    ),
            }));

            return;
        }

        if (name === 'activities') {

            const index = Number(dataset.index);

            setFormData((current) => ({
                ...current,
                activities: current.activities.map(
                    (activity, activityIndex) =>
                        activityIndex === index ? value : activity
                ),
            }));

            return;
        }

        if (name.startsWith('personality.')) {

            const trait = name.slice('personality.'.length);

            setFormData((current) => ({
                ...current,
                personality: {
                    ...current.personality,
                    [trait]: Number(value)
                },
            }));

            return;
        }

        setFormData((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const useMyLocation = () => {

        if (!navigator.geolocation) {
            setLocationMessage('Location is not supported by this browser.');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {

                const position = [coords.latitude, coords.longitude];

                setFormData((current) => ({
                    ...current,
                    location: position
                }));

                setMapCenter(position);
                setLocationMessage('');
            },
            (error) => {
                setLocationMessage(
                    error.message || 'Unable to retrieve your location.'
                );
            }
        );
    };

    const addActivity = () => {
        setFormData((current) => ({
            ...current,
            activities: [...current.activities, '']
        }));
    };

    const handleSubmit = async (event) => {

    event.preventDefault();
    setError('');
    setIsSubmitting(true);

        try {
            let scores = formData.personality;
            const description = formData.description.trim();

            if (analyzedDescription !== description || !hasValidTraitScores(scores)) {
                const result = await analyzeEvent(description);
                if (!hasValidTraitScores(result.scores)) {
                    throw new Error('Unable to analyze all event traits. Please try again.');
                }
                scores = result.scores;
                setFormData((current) => ({
                    ...current,
                    personality: {
                        ...current.personality,
                        ...scores,
                    },
                }));
                setAnalyzedDescription(description);
                setAnalysisError(null);
            }

        const data = new FormData();

        data.append('title', formData.title);
        data.append('descreption', formData.description);
        data.append('capacity', formData.capacity);

        data.append(
            'isPublic',
            formData.visibility === 'public'
        );

        data.append(
            'isPaid',
            formData.ticketType === 'paid'
        );

        formData.categories.forEach((category) => {
    data.append('category[]', category);
});

        data.append('startDate', formData.startDate);
        data.append('startTime', formData.startTime);
        data.append('endDate', formData.endDate);
        data.append('endTime', formData.endTime);

        data.append(
            'price',
            formData.ticketType === 'paid'
                ? Number(formData.price)
                : 0
        );

        formData.activities.forEach((activity) => {
    if (activity.trim()) {
        data.append('activity[]', activity.trim());
    }
});

        data.append(
            'adventurous',
            scores.adventurous
        );

        data.append(
            'social',
            scores.social
        );

        data.append(
            'creative',
            scores.creative
        );

        data.append(
            'energetic',
            scores.energetic
        );

        data.append('latitude', formData.location[0]);
        data.append('longitude', formData.location[1]);

        // Append the selected image
        if (formData.coverImage) {
            data.append('image', formData.coverImage);
        }
const createdEvent = await createEvent(data);

navigate(`/event/${createdEvent._id}`);

    } catch (submitError) {

        setError(
            submitError?.response?.data?.message ||
            submitError?.message ||
            'Unable to create event.'
        );

    } finally {
        setIsSubmitting(false);
    }
};

    return (
        <main className="create-event">

            <header className="create-event__header">
                <h1>Create Event</h1>
                <p>Give people a reason to get together.</p>
            </header>

            <form
                className="create-event__submit-form"
                onSubmit={handleSubmit}
            >

                <div className="create-event__layout">

                    <div className="create-event__main-column">

                        {/* Event Details */}

                        <section
                            className="create-event__card"
                            aria-labelledby="event-details-heading"
                        >

                            <h2 id="event-details-heading">
                                Event details
                            </h2>

                            <div className="create-event__form">

                                <div className="create-event__field">

                                    <label htmlFor="event-title">
                                        Event title
                                    </label>

                                    <input
                                        id="event-title"
                                        name="title"
                                        type="text"
                                        placeholder="e.g. Clay & Conversations"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="create-event__field">

                                    <label htmlFor="event-description">
                                        Description
                                    </label>

                                    <textarea
                                        id="event-description"
                                        name="description"
                                        placeholder="What will guests do? What should they bring?"
                                        rows="4"
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="create-event__options">

                                    <div className="create-event__field">

                                        <label htmlFor="event-capacity">
                                            Capacity
                                        </label>

                                        <input
                                            id="event-capacity"
                                            name="capacity"
                                            type="number"
                                            min="2"
                                            placeholder="Number of guests"
                                            value={formData.capacity}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                    <fieldset className="create-event__visibility">

                                        <legend>Visibility</legend>

                                        <div className="create-event__visibility-options">

                                            <label className="create-event__visibility-option">

                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    value="public"
                                                    checked={formData.visibility === 'public'}
                                                    onChange={handleChange}
                                                />

                                                <span>Public</span>

                                            </label>

                                            <label className="create-event__visibility-option">

                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    value="private"
                                                    checked={formData.visibility === 'private'}
                                                    onChange={handleChange}
                                                />

                                                <span>Private</span>

                                            </label>

                                        </div>

                                    </fieldset>

                                </div>

                            </div>

                        </section>

                        {/* Schedule and Location */}

                        <section
                            className="create-event__schedule-card"
                            aria-labelledby="schedule-heading"
                        >

                            <h2 id="schedule-heading">
                                Schedule &amp; location
                            </h2>

                            <div className="create-event__schedule-fields">

                                <div className="create-event__field">

                                    <label htmlFor="event-start-date">
                                        Start date
                                    </label>

                                    <input
                                        id="event-start-date"
                                        name="startDate"
                                        type="date"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="create-event__field">

                                    <label htmlFor="event-start-time">
                                        Start time
                                    </label>

                                    <input
                                        id="event-start-time"
                                        name="startTime"
                                        type="time"
                                        value={formData.startTime}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="create-event__field">

                                    <label htmlFor="event-end-date">
                                        End date
                                    </label>

                                    <input
                                        id="event-end-date"
                                        name="endDate"
                                        type="date"
                                        value={formData.endDate}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="create-event__field">

                                    <label htmlFor="event-end-time">
                                        End time
                                    </label>

                                    <input
                                        id="event-end-time"
                                        name="endTime"
                                        type="time"
                                        value={formData.endTime}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                            <div
                                className="create-event__map-wrap"
                                aria-label="Select event location on the map"
                            >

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

                                    <MapClickHandler
                                        onLocationChange={(location) =>
                                            setFormData((current) => ({
                                                ...current,
                                                location
                                            }))
                                        }
                                    />

                                    <Marker
                                        position={formData.location}
                                        icon={eventMapMarker}
                                    />

                                </MapContainer>

                                <button
                                    className="create-event__locate-button"
                                    type="button"
                                    onClick={useMyLocation}
                                >

                                    <span
                                        className="create-event__locate-icon"
                                        aria-hidden="true"
                                    />

                                    Use my location

                                </button>

                            </div>

                            {locationMessage && (
                                <p
                                    className="create-event__location-message"
                                    role="status"
                                >
                                    {locationMessage}
                                </p>
                            )}

                        </section>

                    </div>

                    <div className="create-event__side-column">

                        {/* Personality and Atmosphere */}

                        <section
                            className="create-event__personality-card"
                            aria-labelledby="personality-heading"
                        >

                            <h2 id="personality-heading">
                                Personality &amp; Atmosphere
                            </h2>

                            <p>
                                Describe your event’s atmosphere to help us find
                                the right people.
                            </p>

                            {analysisMessage && (
                                <p
                                    className="create-event__analysis-status"
                                    role="alert"
                                >
                                    {analysisMessage}
                                </p>
                            )}

                            <div
                                className="create-event__traits"
                                aria-busy={isAnalyzing}
                            >

                                {personalityTraits.map(({ id, left, right }) => (

                                    <div
                                        className={`create-event__trait create-event__trait--${id}${isAnalyzing ? ' is-loading' : ''}`}
                                        key={id}
                                        style={{
                                            '--trait-value': `${formData.personality[id]}%`
                                        }}
                                    >

                                        <div className="create-event__trait-content">

                                            <div className="create-event__trait-labels">

                                                <span>
                                                    <strong>{right}</strong>{' '}
                                                    {formData.personality[id]}%
                                                </span>

                                                <span>
                                                    {100 - formData.personality[id]}%{' '}
                                                    <strong>{left}</strong>
                                                </span>

                                            </div>

                                            <input
                                                id={`personality-${id}`}
                                                name={`personality.${id}`}
                                                type="range"
                                                min="0"
                                                max="100"
                                                value={formData.personality[id]}
                                                onChange={handleChange}
                                                aria-label={`${left} to ${right}`}
                                                disabled={isAnalyzing}
                                            />

                                        </div>

                                        {isAnalyzing && (
                                            <div
                                                className="create-event__trait-skeleton"
                                                aria-hidden="true"
                                            >
                                                <div className="create-event__trait-skeleton-labels">
                                                    <span />
                                                    <span />
                                                </div>
                                                <span className="create-event__trait-skeleton-track" />
                                            </div>
                                        )}

                                    </div>

                                ))}

                            </div>

                        </section>

                        {/* Cover and Categories */}

                        <section
                            className="create-event__cover-card"
                            aria-labelledby="cover-heading"
                        >

                            <h2 id="cover-heading">
                                Cover &amp; categories
                            </h2>

                            <label
                                className="create-event__upload-label"
                                htmlFor="event-cover"
                            >
                                Images:
                            </label>

                            <label
                                className="create-event__upload"
                                htmlFor="event-cover"
                                onDragOver={(event) => event.preventDefault()}
                                onDrop={(event) => {
                                    event.preventDefault();
                                    handleCoverFile(event.dataTransfer.files[0]);
                                }}
                            >

                                <input
                                    id="event-cover"
                                    name="coverImage"
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    onChange={handleChange}
                                />

                                <span
                                    className="create-event__upload-icon"
                                    aria-hidden="true"
                                >
                                    ↑
                                </span>

                                <strong>
                                    {formData.coverImage?.name ||
                                        'Click to upload or drag and drop'}
                                </strong>

                                <span>JPG or PNG · Up to 10 MB</span>

                            </label>

                            {error && (
                                <p
                                    className="create-event__form-error"
                                    role="alert"
                                >
                                    {error}
                                </p>
                            )}

                            {/* Dynamic Categories */}

                            <h3>Categories</h3>

                            <div className="create-event__categories">

                                {categoriesLoading ? (

                                    <p>Loading categories...</p>

                                ) : categoriesError ? (

                                    <p className="error">
                                        {categoriesError}
                                    </p>

                                ) : eventCategories.length === 0 ? (

                                    <p>No categories available.</p>

                                ) : (

                                    eventCategories.map((category) => (

                                        <label
                                            className={
                                                formData.categories.includes(category._id)
                                                    ? 'is-selected'
                                                    : ''
                                            }
                                            key={category._id}
                                        >

                                            <input
                                                className="create-event__visually-hidden"
                                                type="checkbox"
                                                name="categories"
                                                value={category._id}
                                                checked={formData.categories.includes(category._id)}
                                                onChange={handleChange}
                                            />

                                            <span>{category.category}</span>

                                        </label>

                                    ))

                                )}

                            </div>

                            {/* Activities */}

                            <h3 className="create-event__activities-heading">
                                Activities
                            </h3>

                            <div className="create-event__activity-fields">

                                {formData.activities.map((activity, index) => (

                                    <div
                                        className="create-event__activity-form"
                                        key={index}
                                    >

                                        <label
                                            className="create-event__visually-hidden"
                                            htmlFor={`event-activity-${index}`}
                                        >
                                            Activity {index + 1}
                                        </label>

                                        <input
                                            id={`event-activity-${index}`}
                                            name="activities"
                                            data-index={index}
                                            value={activity}
                                            onChange={handleChange}
                                            placeholder="Add an activity"
                                        />

                                        <button
                                            type="button"
                                            onClick={addActivity}
                                            aria-label="Add another activity"
                                        >
                                            +
                                        </button>

                                    </div>

                                ))}

                            </div>

                        </section>

                        {/* Tickets and Pricing */}

                        <section
                            className="create-event__tickets-card"
                            aria-labelledby="tickets-heading"
                        >

                            <h2 id="tickets-heading">
                                Tickets &amp; pricing
                            </h2>

                            <fieldset className="create-event__ticket-options">

                                <legend className="create-event__visually-hidden">
                                    Ticket type
                                </legend>

                                <label
                                    className={
                                        formData.ticketType === 'free'
                                            ? 'is-selected'
                                            : ''
                                    }
                                >

                                    <input
                                        type="radio"
                                        name="ticketType"
                                        value="free"
                                        checked={formData.ticketType === 'free'}
                                        onChange={handleChange}
                                    />

                                    Free event

                                </label>

                                <label
                                    className={
                                        formData.ticketType === 'paid'
                                            ? 'is-selected'
                                            : ''
                                    }
                                >

                                    <input
                                        type="radio"
                                        name="ticketType"
                                        value="paid"
                                        checked={formData.ticketType === 'paid'}
                                        onChange={handleChange}
                                    />

                                    Paid event

                                </label>

                            </fieldset>

                            {formData.ticketType === 'paid' && (

                                <div className="create-event__field create-event__price-field">

                                    <label htmlFor="event-price">
                                        Price in BHD
                                    </label>

                                    <div className="create-event__price-input">

                                        <span>BHD</span>

                                        <input
                                            id="event-price"
                                            name="price"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={formData.price}
                                            onChange={handleChange}
                                        />

                                    </div>

                                </div>

                            )}

                        </section>

                    </div>

                </div>

                <button
                    className="create-event__submit"
                    type="submit"
                    disabled={isSubmitting || categoriesLoading || isAnalyzing}
                >
                    {isSubmitting ? 'Creating event...' : 'Create event'}
                </button>

            </form>

        </main>
    );
}

export default CreateEventPage;