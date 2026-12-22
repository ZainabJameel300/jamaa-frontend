import { getAdminBookings } from "../../services/adminService";
import AdminTable from "./AdminTable";
import formatAdminDate from "./formatAdminDate";
import useAdminList from "./useAdminList";

const statusColors = {
  Approved: "admin-badge--positive",
  Pending: "admin-badge--pending",
  "Payment Pending": "admin-badge--pending",
  Rejected: "admin-badge--rejected",
};

export default function AdminBookings() {
  const { rows, error, reload } = useAdminList(getAdminBookings);

  return (
    <section className="admin-section" aria-labelledby="admin-bookings-title">
      <header className="admin-section__header">
        <h2 id="admin-bookings-title">Bookings</h2>
        <p>Review member bookings and their current status.</p>
      </header>
      <AdminTable title="Bookings" columns={["Member", "Event", "Event date", "Booked on", "Status"]}
        rows={rows} error={error} reload={reload} emptyMessage="No bookings found.">
        {rows?.map((booking) => (
          <tr key={booking._id}>
            <td><strong>{booking.user?.username || booking.user?.email || "Unavailable"}</strong></td>
            <td>{booking.event?.title || "Unavailable"}</td>
            <td>{formatAdminDate(booking.event?.startDate)}</td>
            <td>{formatAdminDate(booking.createdAt)}</td>
            <td>
              <span className={["admin-badge", statusColors[booking.status]].filter(Boolean).join(" ")}>
                {booking.status || "Unknown"}
              </span>
            </td>
          </tr>
        ))}
      </AdminTable>
    </section>
  );
}
