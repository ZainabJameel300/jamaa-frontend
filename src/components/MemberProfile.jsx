import { useState } from "react";
import MyTickets from "./MyTickets";
import EntryPasses from "./EntryPasses";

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
                    className={activeTab === "Entry Passes" ? "active" : ""}
                    onClick={() => setActiveTab("Entry Passes")}
                >
                    Entry Passes
                </button>

            </div>

            {activeTab === "My Tickets" && (
                <MyTickets/>
            )}

            {activeTab === "Entry Passes" && (
                <EntryPasses/>
            )}

        </div>
    );
}

export default MemberProfile;