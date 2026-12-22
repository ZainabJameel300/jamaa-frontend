import { useState, useEffect } from "react";
import { myBookings } from "../services/bookingService";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faQrcode,faExpand} from "@fortawesome/free-solid-svg-icons";
import { SkeletonWrapper } from "react-skeletonify";
import QRCode from "./QRCode";
import QRCodeDialog from "./QRCodeDialog";
import EmptyState from "./EmptyState";
import "../style/EntryPasses.css";

function EntryPasses() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedBooking, setSelectedBooking] = useState(null);

    async function loadBookings() {
        try {
            setLoading(true);
            setError("");

            const response = await myBookings();

            const approvedBookings = response.filter(
                booking => booking.status === "Approved" && booking.event
            );

            setBookings(approvedBookings);

        } catch (err) {
            console.log(err);
            setError(
                err.response?.data?.message ||
                "Unable to load entry passes."
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBookings();
    }, []);

    return (
        <div className="entry-passes">

            {loading ? (

                <div className="entry-passes-grid">

                    {[1, 2].map(item => (

                        <SkeletonWrapper
                            key={item}
                            loading={loading}
                            overrideConfig={{
                                background: "#E3E3D8",
                                borderRadius: "8px",
                                animation: "animation-1"
                            }}
                        >

                            <div className="entry-pass-card">

                                <h3>Event Title</h3>
                                <p>Event Date</p>

                                <div className="entry-pass-placeholder">
                                    QR Code
                                </div>

                                <span>View QR Code</span>

                            </div>

                        </SkeletonWrapper>

                    ))}

                </div>

            ) : error ? (

                <p className="error">{error}</p>

            ) : bookings.length === 0 ? (

                <EmptyState
                    icon={faQrcode}
                    title="No entry passes yet"
                    description="Your QR codes will appear here once your bookings are approved."
                />

            ) : (

                <div className="entry-passes-grid">

                    {bookings.map(booking => (

                        <button
                            type="button"
                            className="entry-pass-card"
                            key={booking._id}
                            onClick={() => setSelectedBooking(booking)}
                        >

                            <h3>{booking.event.title}</h3>

                            <p>
                                {new Date(
                                    booking.event.startDate
                                ).toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                })}
                            </p>

                            <QRCode bookingId={booking._id} />

                            <span className="entry-pass-expand">
                                <FontAwesomeIcon icon={faExpand} />
                                View QR Code
                            </span>

                        </button>

                    ))}

                </div>

            )}

            {selectedBooking && (
                <QRCodeDialog
                    booking={selectedBooking}
                    onClose={() => setSelectedBooking(null)}
                />
            )}

        </div>
    );
}

export default EntryPasses;