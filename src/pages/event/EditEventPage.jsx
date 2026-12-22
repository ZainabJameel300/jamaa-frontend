import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {getEventById,updateEvent} from "../../services/eventService";
import { getAllCategories } from "../../services/categoryService";
import { SkeletonWrapper } from "react-skeletonify";

import L from "leaflet";
import {MapContainer,Marker,TileLayer,useMap,useMapEvents} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./CreateEventPage.css";

const initialMapPosition = [26.2154, 50.5832];

const eventMapMarker = L.divIcon({
    className: "create-event__map-marker-icon",
    html: '<span class="create-event__map-marker"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
});

const personalityTraits = [
    { id: "adventurous", left: "Routine-loving", right: "Adventurous" },
    { id: "social", left: "Reserved", right: "Social" },
    { id: "creative", left: "Practical", right: "Creative" },
    { id: "energetic", left: "Relaxed", right: "Energetic" },
];

function MapClickHandler({ onLocationChange }) {
    useMapEvents({
        click(event) {
            onLocationChange([
                event.latlng.lat,
                event.latlng.lng
            ]);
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

function EditEventPage() {

    const { eventId } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [eventCategories, setEventCategories] = useState([]);
    const [mapCenter, setMapCenter] = useState(initialMapPosition);
    const [locationMessage, setLocationMessage] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        capacity: "",
        visibility: "public",
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        location: initialMapPosition,
        address: "",
        personality: {
            adventurous: 50,
            social: 50,
            creative: 50,
            energetic: 50
        },
        categories: [],
        activities: [""],
        image: "",
        ticketType: "paid",
        price: "0.00"
    });

    async function loadEvent() {
        try {
            setLoading(true);
            setError("");

            const [event, categories] = await Promise.all([
                getEventById(eventId),
                getAllCategories()
            ]);

            setEventCategories(categories);

            const position = [
                event.location?.latitude ?? initialMapPosition[0],
                event.location?.longitude ?? initialMapPosition[1]
            ];

            setMapCenter(position);

            setFormData({
                title: event.title || "",
                description: event.descreption || "",
                capacity: event.capacity ?? "",
                visibility: event.isPublic ? "public" : "private",

                startDate: event.startDate
                    ? event.startDate.split("T")[0]
                    : "",

                startTime: event.startTime || "",

                endDate: event.endDate
                    ? event.endDate.split("T")[0]
                    : "",

                endTime: event.endTime || "",

                location: position,
                address: event.location?.address || "",

                personality: {
                    adventurous: event.adventurous ?? 50,
                    social: event.social ?? 50,
                    creative: event.creative ?? 50,
                    energetic: event.energetic ?? 50
                },

                categories: event.category?.map(
                    category => category._id || category
                ) || [],

                activities: event.activity?.length
                    ? event.activity
                    : [""],

                image: event.image || "",
                ticketType: event.isPaid ? "paid" : "free",
                price: event.price ?? 0
            });

        } catch (err) {
            console.log(err);

            setError(
                err.response?.data?.message ||
                "Unable to load event."
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEvent();
    }, [eventId]);

    function handleChange(event) {

        const { name, value, checked, dataset } = event.target;

        setError("");

        if (name === "categories") {

            setFormData(current => ({
                ...current,
                categories: checked
                    ? [...current.categories, value]
                    : current.categories.filter(
                        category => category !== value
                    )
            }));

            return;
        }

        if (name === "activities") {

            const index = Number(dataset.index);

            setFormData(current => ({
                ...current,
                activities: current.activities.map(
                    (activity, activityIndex) =>
                        activityIndex === index ? value : activity
                )
            }));

            return;
        }

        if (name.startsWith("personality.")) {

            const trait = name.slice("personality.".length);

            setFormData(current => ({
                ...current,
                personality: {
                    ...current.personality,
                    [trait]: Number(value)
                }
            }));

            return;
        }

        setFormData(current => ({
            ...current,
            [name]: value
        }));
    }

    function handleLocationChange(position) {
        setFormData(current => ({
            ...current,
            location: position,
            address: ""
        }));
    }

    function useMyLocation() {

        if (!navigator.geolocation) {
            setLocationMessage(
                "Location is not supported by this browser."
            );
            return;
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {

                const position = [
                    coords.latitude,
                    coords.longitude
                ];

                handleLocationChange(position);
                setMapCenter(position);
                setLocationMessage("");

            },
            (err) => {
                setLocationMessage(
                    err.message || "Unable to retrieve your location."
                );
            }
        );
    }

    function addActivity() {
        setFormData(current => ({
            ...current,
            activities: [...current.activities, ""]
        }));
    }

    function removeActivity(index) {
        setFormData(current => ({
            ...current,
            activities: current.activities.filter(
                (_, activityIndex) => activityIndex !== index
            )
        }));
    }

    async function handleSubmit(event) {

        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {

            await updateEvent(eventId, {
                title: formData.title,
                descreption: formData.description,
                capacity: Number(formData.capacity),

                isPublic: formData.visibility === "public",
                isPaid: formData.ticketType === "paid",

                category: formData.categories,

                startDate: formData.startDate,
                startTime: formData.startTime,
                endDate: formData.endDate,
                endTime: formData.endTime,

                price: formData.ticketType === "paid"
                    ? Number(formData.price)
                    : 0,

                activity: formData.activities
                    .map(activity => activity.trim())
                    .filter(Boolean),

                adventurous: formData.personality.adventurous,
                social: formData.personality.social,
                creative: formData.personality.creative,
                energetic: formData.personality.energetic,

                image: formData.image,

                latitude: formData.location[0],
                longitude: formData.location[1],
                address: formData.address
            });

            navigate(`/event/${eventId}`);

        } catch (err) {
            console.log(err);

            setError(
                err.response?.data?.message ||
                "Unable to update event."
            );

        } finally {
            setIsSubmitting(false);
        }
    }

    if (loading) {
        return (
            <main className="create-event">

                <header className="create-event__header">
                    <h1>Edit Event</h1>
                    <p>Update your event details.</p>
                </header>

                <SkeletonWrapper
                    loading={loading}
                    overrideConfig={{
                        background: "#E3E3D8",
                        borderRadius: "8px",
                        animation: "animation-1"
                    }}
                >
                    <div className="create-event__layout">

                        <div className="create-event__main-column">

                            <section className="create-event__card">
                                <h2>Event details</h2>

                                <div className="create-event__form">

                                    <div className="create-event__field">
                                        <label>Event title</label>
                                        <input disabled placeholder="Event title" />
                                    </div>

                                    <div className="create-event__field">
                                        <label>Description</label>
                                        <textarea disabled rows="4" />
                                    </div>

                                    <div className="create-event__field">
                                        <label>Capacity</label>
                                        <input disabled />
                                    </div>

                                </div>
                            </section>

                            <section className="create-event__schedule-card">
                                <h2>Schedule &amp; location</h2>

                                <div className="create-event__schedule-fields">
                                    {[1, 2, 3, 4].map(item => (
                                        <div
                                            className="create-event__field"
                                            key={item}
                                        >
                                            <label>Event schedule</label>
                                            <input disabled />
                                        </div>
                                    ))}
                                </div>

                                <div
                                    style={{
                                        height: "280px",
                                        background: "#E3E3D8",
                                        borderRadius: "12px"
                                    }}
                                >
                                    Event location
                                </div>
                            </section>

                        </div>

                        <div className="create-event__side-column">

                            <section className="create-event__personality-card">
                                <h2>Personality &amp; Atmosphere</h2>

                                {personalityTraits.map(trait => (
                                    <div key={trait.id}>
                                        <p>{trait.right}</p>
                                        <input type="range" disabled />
                                    </div>
                                ))}
                            </section>

                            <section className="create-event__cover-card">
                                <h2>Cover &amp; categories</h2>

                                <div className="create-event__upload">
                                    Event cover image
                                </div>

                                <h3>Categories</h3>

                                <div className="create-event__categories">
                                    {[1, 2, 3, 4, 5].map(item => (
                                        <label key={item}>Category</label>
                                    ))}
                                </div>
                            </section>

                            <section className="create-event__tickets-card">
                                <h2>Tickets &amp; pricing</h2>
                                <input disabled />
                            </section>

                        </div>

                    </div>
                </SkeletonWrapper>

            </main>
        );
    }

    if (error && !formData.title) {
        return <p className="error">{error}</p>;
    }

    return (
        <main className="create-event">

            <header className="create-event__header">
                <h1>Edit Event</h1>
                <p>Update your event details and make it even better.</p>
            </header>

            <form
                className="create-event__submit-form"
                onSubmit={handleSubmit}
            >

                <div className="create-event__layout">

                    <div className="create-event__main-column">

                        {/* Event Details */}

                        <section className="create-event__card">

                            <h2>Event details</h2>

                            <div className="create-event__form">

                                <div className="create-event__field">

                                    <label htmlFor="event-title">
                                        Event title
                                    </label>

                                    <input
                                        id="event-title"
                                        name="title"
                                        type="text"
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
                                            max="100"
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
                                                    checked={formData.visibility === "public"}
                                                    onChange={handleChange}
                                                />

                                                <span>Public</span>

                                            </label>

                                            <label className="create-event__visibility-option">

                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    value="private"
                                                    checked={formData.visibility === "private"}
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

                        <section className="create-event__schedule-card">

                            <h2>Schedule &amp; location</h2>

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
                                        min={formData.startDate}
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

                            <div className="create-event__field">

                                <label htmlFor="event-address">
                                    Location address
                                </label>

                                <input
                                    id="event-address"
                                    name="address"
                                    type="text"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter event address"
                                    required
                                />

                            </div>

                            <div className="create-event__map-wrap">

                                <MapContainer
                                    center={formData.location}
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
                                        onLocationChange={handleLocationChange}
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
                                <p className="create-event__location-message">
                                    {locationMessage}
                                </p>
                            )}

                        </section>

                    </div>

                    <div className="create-event__side-column">

                        {/* Personality and Atmosphere */}

                        <section className="create-event__personality-card">

                            <h2>Personality &amp; Atmosphere</h2>

                            <p>
                                Describe your event’s atmosphere to help
                                us find the right people.
                            </p>

                            <div className="create-event__traits">

                                {personalityTraits.map(({ id, left, right }) => (

                                    <div
                                        className={`create-event__trait create-event__trait--${id}`}
                                        key={id}
                                        style={{
                                            "--trait-value": `${formData.personality[id]}%`
                                        }}
                                    >

                                        <div className="create-event__trait-labels">

                                            <span>
                                                <strong>{right}</strong>{" "}
                                                {formData.personality[id]}%
                                            </span>

                                            <span>
                                                {100 - formData.personality[id]}%{" "}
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
                                        />

                                    </div>

                                ))}

                            </div>

                        </section>

                        {/* Cover and Categories */}

                        <section className="create-event__cover-card">

                            <h2>Cover &amp; categories</h2>

                            <label className="create-event__upload-label">
                                Current cover image:
                            </label>

                            {formData.image ? (

                                <img
                                    className="edit-event-cover-preview"
                                    src={formData.image}
                                    alt={formData.title}
                                />

                            ) : (

                                <div className="create-event__upload">
                                    No cover image
                                </div>

                            )}

                            <div className="create-event__field">

                                <label htmlFor="event-image">
                                    Cover image URL
                                </label>

                                <input
                                    id="event-image"
                                    name="image"
                                    type="url"
                                    value={formData.image}
                                    onChange={handleChange}
                                    placeholder="Enter image URL"
                                />

                            </div>

                            <h3>Categories</h3>

                            <div className="create-event__categories">

                                {eventCategories.map(category => (

                                    <label
                                        key={category._id}
                                        className={
                                            formData.categories.includes(category._id)
                                                ? "is-selected"
                                                : ""
                                        }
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

                                ))}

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

                                        <input
                                            name="activities"
                                            data-index={index}
                                            value={activity}
                                            onChange={handleChange}
                                            placeholder="Add an activity"
                                            aria-label={`Activity ${index + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removeActivity(index)}
                                            aria-label="Remove activity"
                                        >
                                            −
                                        </button>

                                    </div>

                                ))}

                                <button
                                    type="button"
                                    className="edit-event-add-activity"
                                    onClick={addActivity}
                                >
                                    + Add activity
                                </button>

                            </div>

                        </section>

                        {/* Tickets and Pricing */}

                        <section className="create-event__tickets-card">

                            <h2>Tickets &amp; pricing</h2>

                            <fieldset className="create-event__ticket-options">

                                <legend className="create-event__visually-hidden">
                                    Ticket type
                                </legend>

                                <label
                                    className={
                                        formData.ticketType === "free"
                                            ? "is-selected"
                                            : ""
                                    }
                                >

                                    <input
                                        type="radio"
                                        name="ticketType"
                                        value="free"
                                        checked={formData.ticketType === "free"}
                                        onChange={handleChange}
                                    />

                                    Free event

                                </label>

                                <label
                                    className={
                                        formData.ticketType === "paid"
                                            ? "is-selected"
                                            : ""
                                    }
                                >

                                    <input
                                        type="radio"
                                        name="ticketType"
                                        value="paid"
                                        checked={formData.ticketType === "paid"}
                                        onChange={handleChange}
                                    />

                                    Paid event

                                </label>

                            </fieldset>

                            {formData.ticketType === "paid" && (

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
                                            max="100"
                                            step="0.001"
                                            value={formData.price}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                </div>

                            )}

                        </section>

                    </div>

                </div>

                {error && (
                    <p className="create-event__form-error" role="alert">
                        {error}
                    </p>
                )}

                <div className="edit-event-actions">

                    <button
                        type="button"
                        className="edit-event-cancel"
                        onClick={() => navigate(-1)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>

                    <button
                        className="create-event__submit"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Saving changes..." : "Save changes"}
                    </button>

                </div>

            </form>

        </main>
    );
}

export default EditEventPage;