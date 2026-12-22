import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarCheck,
  faCalendarDays,
  faShieldHalved,
  faTicket,
  faUserTie,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { getAdminStats } from "../../services/adminService";
import Skeleton from "../../components/Skeleton";
import "../../style/AdminOverview.css";

const metrics = [
  { key: "totalUsers", label: "Total users", icon: faUsers },
  { key: "organizers", label: "Organizers", icon: faUserTie },
  { key: "admins", label: "Admins", icon: faShieldHalved },
  { key: "totalEvents", label: "Total events", icon: faCalendarDays },
  { key: "upcomingEvents", label: "Upcoming events", icon: faCalendarCheck },
  { key: "totalBookings", label: "Total bookings", icon: faTicket },
];

const formatCount = new Intl.NumberFormat();

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getAdminStats(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!metrics.every(({ key }) => Number.isInteger(data?.[key]) && data[key] >= 0)) {
          setError("The server didn't return the dashboard counts. Try again.");
          return;
        }
        setStats(data);
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;
        if (requestError.response?.status === 403) {
          setError("This account no longer has admin access.");
          return;
        }
        setError("Couldn't load the dashboard counts. Try again.");
      });

    return () => controller.abort();
  }, [requestNumber]);

  function retry() {
    setError("");
    setRequestNumber((current) => current + 1);
  }

  return (
    <section className="admin-overview" aria-labelledby="admin-overview-title">
      <header className="admin-overview__header">
        <h2 id="admin-overview-title">Overview</h2>
        <p>Monitor users, events, and bookings across Jamaa.</p>
      </header>

      {!stats && !error && <span className="skeleton-loading-label" role="status">Loading dashboard counts.</span>}
      {error && (
        <div className="admin-overview__notice">
          <p role="alert">{error}</p>
          <button type="button" onClick={retry}>Try again</button>
        </div>
      )}
      {!error && (
        <dl className="admin-overview__metrics" aria-busy={!stats}>
          {metrics.map(({ key, label, icon }) => (
            <div className="admin-overview__metric" key={key}>
              <span className="admin-overview__icon" aria-hidden="true">
                <FontAwesomeIcon icon={icon} />
              </span>
              <dt>{label}</dt>
              <dd>{stats ? formatCount.format(stats[key]) : <Skeleton width={68} height="1em" />}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
