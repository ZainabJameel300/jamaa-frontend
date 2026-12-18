import { useState } from "react";
import EmptyState from "./EmptyState";

function MemberProfile() {

    const [activeTab, setActiveTab] = useState("My Tickets");

    return (
        <div className="profile-bottom">

            <div className="profile-tabs">

                <button
                    className={activeTab === "My Tickets" ? "active" : ""}
                    onClick={() => setActiveTab("My Tickets")}
                >
                    My Tickets
                </button>

                <button
                    className={activeTab === "Personality Test" ? "active" : ""}
                    onClick={() => setActiveTab("Personality Test")}
                >
                    Personality Test
                </button>

            </div>

            {activeTab === "My Tickets" && (
                <div>My Tickets content</div>
            )}

            {activeTab === "Personality Test" && (
                <div>Personality Test content</div>
            )}

        </div>
    );
}

export default MemberProfile;