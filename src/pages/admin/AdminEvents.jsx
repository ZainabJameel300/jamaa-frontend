import { useState } from "react";
import { deleteAdminEvent, getAdminEvents } from "../../services/adminService";
import AdminDeleteDialog from "./AdminDeleteDialog";
import AdminTable from "./AdminTable";
import formatAdminDate from "./formatAdminDate";
import useAdminList from "./useAdminList";

export default function AdminEvents() {
  const { rows, error, reload } = useAdminList(getAdminEvents);
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <section className="admin-section" aria-labelledby="admin-events-title">
      <header className="admin-section__header">
        <h2 id="admin-events-title">Events</h2>
        <p>Review events, their organizers, and who can see them.</p>
      </header>
      <AdminTable title="Events" columns={["Event", "Organizer", "Category", "Date", "Visibility", "Actions"]}
        rows={rows} error={error} reload={reload} emptyMessage="No events found.">
        {rows?.map((event) => (
          <tr key={event._id}>
            <td><strong>{event.title || "Untitled event"}</strong></td>
            <td>{event.organizer?.username || event.organizer?.email || "Unavailable"}</td>
            <td>{event.category?.map((category) => category.category).filter(Boolean).join(", ") || "—"}</td>
            <td>{formatAdminDate(event.startDate)}</td>
            <td>
              <span className={event.isPublic ? "admin-badge admin-badge--positive" : "admin-badge"}>
                {event.isPublic ? "Public" : "Private"}
              </span>
            </td>
            <td>
              <button className="admin-button admin-button--delete" type="button" onClick={() => setSelectedEvent(event)}>
                Delete event
              </button>
            </td>
          </tr>
        ))}
      </AdminTable>
      {selectedEvent && (
        <AdminDeleteDialog
          title="Delete event?"
          name={selectedEvent.title || "Untitled event"}
          description="This permanently removes the event and all of its bookings."
          onDelete={() => deleteAdminEvent(selectedEvent._id)}
          onClose={() => setSelectedEvent(null)}
          onDeleted={() => {
            setSelectedEvent(null);
            reload();
          }}
        />
      )}
    </section>
  );
}
