import { Link, NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import jamaaLogo from "../assets/jamaa_logo3.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { faCompass } from "@fortawesome/free-solid-svg-icons";
import "../style/Navbar.css";
import { faPlus, faUser } from "@fortawesome/free-solid-svg-icons";
import { faMap, faStar } from "@fortawesome/free-solid-svg-icons";
import { getPersonalityResults } from "../../utils/personalityResults";
import "../style/Navbar.css";

function Navbar() {
  const { logout, user } = useAuth();
  const results = getPersonalityResults(user);

  return (
    <aside className="sidebar">
      <Link
        className="sidebar-brand"
        to={user?.role === "organizer" ? `/profile/${user._id}` : "/"}
      >
        <img src={jamaaLogo} alt="Jamaa Logo" />
      </Link>

      <nav className="sidebar-links">
        {user?.role !== "organizer" && (
          <>
            <NavLink to="/" end>
              <FontAwesomeIcon icon={faMap} />
              Discover
            </NavLink>

            <NavLink to="/event" end>
              <FontAwesomeIcon icon={faCompass} />
              Browse events
            </NavLink>
          </>
        )}

        {user?.role === "organizer" && (
          <NavLink to="/event/create">
            <FontAwesomeIcon icon={faPlus} />
            Create Event
          </NavLink>
        )}

        {user && (
          <NavLink to={`profile/${user._id}`}>
            <FontAwesomeIcon icon={faUser} />
            My Profile
          </NavLink>
        )}
        {results && (
          <NavLink
            className="sidebar-results-link"
            to="/personality-test/results"
          >
            <FontAwesomeIcon icon={faStar} />
            Personality Results
          </NavLink>
        )}
        {user?.role === "admin" && (
          <NavLink to="/admin">
            <FontAwesomeIcon icon={faShieldHalved} />
            Admin Dashboard
          </NavLink>
        )}
      </nav>

      <div className="sidebar-footer">
        {user ? (
          <div className="sidebar-account">
            <Link to={`/profile/${user._id}`} className="sidebar-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} />
              ) : (
                user.username?.charAt(0).toUpperCase() || ""
              )}
            </Link>

            <div>
              <Link to={`/profile/${user._id}`} className="sidebar-username">
                <strong>{user.username}</strong>
              </Link>

              <button onClick={logout}>Sign Out</button>
            </div>
          </div>
        ) : (
          <div className="sidebar-auth">
            <Link to="/sign-in">Sign In</Link>
            <Link to="/sign-up">Sign Up</Link>
          </div>
        )}
      </div>
    </aside>
  );
}

export default Navbar;
