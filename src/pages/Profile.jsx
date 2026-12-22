import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { getProfileById } from "../services/profileService";
import EditProfileDialog from "../components/EditProfileDialog";
import MemberProfile from "../components/MemberProfile";
import OrganizerProfile from "../components/OrganizerProfile";
<<<<<<< HEAD
import { SkeletonWrapper } from "react-skeletonify";
=======
import Skeleton from "../components/Skeleton";
import { getPersonalityResults } from "../../utils/personalityResults";
>>>>>>> 91f202e799ae98c3189c493b4d6c090df74c5c5b

import "react-skeletonify/dist/index.css";
import "../style/Profile.css";

function Profile() {
  const { userId } = useParams();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const response = await getProfileById(userId);

      setProfile(response);
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, [userId]);

  function getRoleLabel(role) {
    if (role === "organizer") {
      return "JAMAA Organizer";
    } else if (role === "admin") {
      return "JAMAA Admin";
    } else {
      return "JAMAA Member";
    }
  }

<<<<<<< HEAD
=======
  const heading = (
    <div className="profile-heading">
      <h1>My Profile</h1>
      <p>A little about you, and how you like to get together.</p>
    </div>
  );

  if (loading) {
    return (
      <section className="profile-page">
        {heading}
        <span className="skeleton-loading-label" role="status">Loading profile.</span>
        <div className="profile-container">
          <div className="profile-top">
            <Skeleton className="profile-avatar skeleton--pill" />
            <div className="skeleton-stack">
              <Skeleton width={85} height={11} />
              <Skeleton width={150} height={30} />
              <Skeleton width={95} height={14} />
            </div>
          </div>
          <div className="profile-bio skeleton-stack">
            <Skeleton width="76%" height={15} />
            <Skeleton width="47%" height={15} />
          </div>
        </div>
      </section>
    );
  }

>>>>>>> 91f202e799ae98c3189c493b4d6c090df74c5c5b
  if (error) {
    return <p className="profile-message">{error}</p>;
  }

  if (!loading && !profile) {
    return <p className="profile-message">Profile not found.</p>;
  }

  return (
    <section className="profile-page">
<<<<<<< HEAD
      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>A little about you, and how you like to get together.</p>
      </div>
=======
      {heading}
>>>>>>> 91f202e799ae98c3189c493b4d6c090df74c5c5b

      <SkeletonWrapper
        loading={loading}
        overrideConfig={{
          background: "#E3E3D8",
          borderRadius: "8px",
          animation: "animation-1",
        }}
      >
        <div className="profile-container">
          <div className="profile-top">
            <div className="profile-avatar">
              {profile?.avatar ? (
                <img src={profile.avatar} alt={profile.fullName} />
              ) : (
                profile?.username?.charAt(0).toUpperCase() || "U"
              )}
            </div>

            <div className="profile-information">
              <span className="profile-role">
                {getRoleLabel(profile?.role)}
              </span>

              <h2>{profile?.fullName || "Full Name"}</h2>

              <span className="profile-username">
                @{profile?.username || "username"}
              </span>
            </div>

            <button
              className="profile-edit-button"
              onClick={() => setIsDialogOpen(true)}
              disabled={loading}
            >
              Edit profile
            </button>
          </div>

          <p className="profile-bio">
            {loading
              ? "This is a placeholder for the user's biography."
              : profile?.bio || "No bio added yet."}
          </p>
        </div>
      </SkeletonWrapper>

      {!loading && profile?.role === "user" && <MemberProfile />}

      {!loading && ["organizer", "admin"].includes(profile?.role) && (
        <OrganizerProfile />
      )}

      {!loading && isDialogOpen && (
        <EditProfileDialog
          userId={userId}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </section>
  );
}

export default Profile;
