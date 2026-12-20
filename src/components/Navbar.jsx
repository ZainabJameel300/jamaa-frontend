import { Link, NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import jamaaLogo from "../assets/jamaa_logo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faUser, faCompass } from "@fortawesome/free-solid-svg-icons";
import "../style/Navbar.css";
import { faMap, faPlus, faUser } from "@fortawesome/free-solid-svg-icons";
import '../style/Navbar.css';

function Navbar() {
  const { logout, user } = useAuth();

  return (
    <aside className="sidebar">
      <Link className="sidebar-brand" to="/">
        <img src={jamaaLogo} alt="Jamaa Logo" />
      </Link>

      <nav className="sidebar-links">
        <NavLink to="/" end>
          <FontAwesomeIcon icon={faMap} />
          Discover
        </NavLink>
        <NavLink to="/event" end>
          <FontAwesomeIcon icon={faCompass} />
          Browse events
        </NavLink>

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
