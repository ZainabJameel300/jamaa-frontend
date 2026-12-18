import { useState, useEffect } from "react";
import { getProfileById, updateProfile } from "../services/profileService";
import "../style/EditProfileDialog.css";

function EditProfileDialog({ userId, onClose }) {

    const [formData, setFormData] = useState({
        username: "",
        fullName: "",
        avatar: "",
        bio: ""
    });

    const [error, setError] = useState("");

    async function loadProfile() {
        try {
            const response = await getProfileById(userId);

            setFormData({
                username: response.username,
                fullName: response.fullName,
                avatar: response.avatar || "",
                bio: response.bio || ""
            });

        } catch (err) {
            console.log(err);
            setError("Unable to load profile.");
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

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            setError("");

            await updateProfile(userId, formData);

            onClose();
            window.location.reload();

        } catch (err) {
            console.log(err);
            setError(
                err.response?.data?.message || "Unable to update profile."
            );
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

                <div className="edit-profile-avatar">
                    {formData.avatar ? (
                        <img
                            src={formData.avatar}
                            alt="Profile preview"
                        />
                    ) : (
                        formData.username.charAt(0).toUpperCase()
                    )}
                </div>

                <form onSubmit={handleSubmit}>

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
                        Profile Image URL <span>(optional)</span>
                    </label>

                    <input
                        type="url"
                        name="avatar"
                        id="avatar"
                        placeholder="https://example.com/image.jpg"
                        value={formData.avatar}
                        onChange={handleChange}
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
                        >
                            Save Changes
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}

export default EditProfileDialog;