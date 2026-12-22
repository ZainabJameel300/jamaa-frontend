import { useState, useEffect } from "react";
import { getProfileById, updateProfile } from "../services/profileService";
import Skeleton from "./Skeleton";
import "../style/EditProfileDialog.css";

function EditProfileDialog({ userId, onClose }) {

    const [formData, setFormData] = useState({
        username: "",
        fullName: "",
        avatar: "",
        bio: ""
    });

    const [loadingProfile, setLoadingProfile] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function loadProfile() {
        try {
            setLoadingProfile(true);
            setError("");

            const response = await getProfileById(userId);

            setFormData({
                username: response.username,
                fullName: response.fullName,
                avatar: "",
                bio: response.bio || ""
            });

        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Unable to load profile.");

        } finally {
            setLoadingProfile(false);
        }
    }

    useEffect(() => {
        loadProfile();
    }, [userId]);

    function handleChange(event) {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    }

    function handleImage(event) {
        setFormData({
            ...formData,
            avatar: event.target.files[0]
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (loadingProfile || saving) return;

        try {
            setSaving(true);
            setError("");

            const data = new FormData();

            data.append("fullName", formData.fullName);
            data.append("username", formData.username);
            data.append("bio", formData.bio);

            if (formData.avatar) {
                data.append("avatar", formData.avatar);
            }

            await updateProfile(userId, data);

            onClose();
            window.location.reload();

        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Unable to update profile.");

        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="edit-profile-overlay" onClick={onClose}>

            <div
                className="edit-profile-container"
                onClick={(event) => event.stopPropagation()}
            >

                <div className="edit-profile-header">
                    <div>
                        <h1>Edit Profile</h1>
                        <p>Make changes to your personal information.</p>
                    </div>

                    <button
                        type="button"
                        className="close-profile-dialog"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                {loadingProfile && (
                    <div className="skeleton-stack">
                        <span className="skeleton-loading-label" role="status">Loading profile editor.</span>
                        {[44, 44, 44, 104].map((height, index) => (
                            <div className="skeleton-stack" key={index}>
                                <Skeleton width={94} height={14} />
                                <Skeleton width="100%" height={height} />
                            </div>
                        ))}
                        <Skeleton width={125} height={42} />
                    </div>
                )}

                <form onSubmit={handleSubmit} hidden={loadingProfile}>

                    <label htmlFor="fullName">
                        Full Name
                    </label>

                    <input
                        type="text"
                        name="fullName"
                        id="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="username">
                        Username
                    </label>

                    <input
                        type="text"
                        name="username"
                        id="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="avatar">
                        Upload Profile Image <span>(optional)</span>
                    </label>

                    <input
                        type="file"
                        name="avatar"
                        id="avatar"
                        accept="image/*"
                        onChange={handleImage}
                    />

                    <label htmlFor="bio">
                        Bio <span>(optional)</span>
                    </label>

                    <textarea
                        name="bio"
                        id="bio"
                        placeholder="Tell us a little about yourself..."
                        value={formData.bio}
                        onChange={handleChange}
                    />

                    {error && (
                        <p className="error">{error}</p>
                    )}

                    <div className="edit-profile-footer">

                        <button
                            type="button"
                            className="cancel-profile-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-profile-button"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}

export default EditProfileDialog;
