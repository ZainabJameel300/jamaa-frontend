import { NavLink, Outlet } from "react-router";
import "../../style/AdminDashboard.css";

export default function AdminLayout() {
  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard__header">
        <h1>Admin Dashboard</h1>
        <nav className="admin-dashboard__tabs" aria-label="Admin dashboard">
          <NavLink to="/admin" end>Overview</NavLink>
          <NavLink to="/admin/users">Users</NavLink>
          <NavLink to="/admin/events">Events</NavLink>
          <NavLink to="/admin/bookings">Bookings</NavLink>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
