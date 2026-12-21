import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { getProfileById } from "../services/profileService";
import EditProfileDialog from "../components/EditProfileDialog";
import MemberProfile from "../components/MemberProfile";
import OrganizerProfile from "../components/OrganizerProfile";
import { SkeletonWrapper } from "react-skeletonify";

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

    if (error) {
        return <p className="profile-message">{error}</p>;
    }

    if (!loading && !profile) {
        return <p className="profile-message">Profile not found.</p>;
    }

    return (
        <section className="profile-page">

            <div className="profile-heading">
                <h1>My Profile</h1>
                <p>A little about you, and how you like to get together.</p>
            </div>

            <SkeletonWrapper
                loading={loading}
                overrideConfig={{
                    background: "#E3E3D8",
                    borderRadius: "8px",
                    animation: "animation-1"
                }}
            >

                <div className="profile-container">

                    <div className="profile-top">

                        <div className="profile-avatar">
                            {profile?.avatar ? (
                                <img
                                    src={profile.avatar}
                                    alt={profile.fullName}
                                />
                            ) : (
                                profile?.username?.charAt(0).toUpperCase() || "U"
                            )}
                        </div>

                        <div className="profile-information">

                            <span className="profile-role">
                                {getRoleLabel(profile?.role)}
                            </span>

                            <h2>
                                {profile?.fullName || "Full Name"}
                            </h2>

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

            {!loading && profile?.role === "user" && (
                <MemberProfile />
            )}

            {!loading && profile?.role === "organizer" && (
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