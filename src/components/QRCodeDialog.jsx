import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import QRCode from "./QRCode";

function QRCodeDialog({ booking, onClose }) {

    return (
        <div className="entry-pass-overlay" onClick={onClose}>

            <div
                className="entry-pass-dialog"
                onClick={event => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Event entry pass"
            >

                <button
                    className="entry-pass-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    <FontAwesomeIcon icon={faXmark} />
                </button>

                <h2>{booking.event.title}</h2>

                <p className="entry-pass-date">
                    {new Date(booking.event.startDate).toLocaleDateString("en-GB")}
                </p>

                <div className="entry-pass-large-qr">
                    <QRCode bookingId={booking._id} />
                </div>

                <p>
                    Present this QR code to the organizer upon arrival.
                </p>

                <button className="entry-pass-done" onClick={onClose}>
                    Close
                </button>

            </div>

        </div>
    );
}

export default QRCodeDialog;