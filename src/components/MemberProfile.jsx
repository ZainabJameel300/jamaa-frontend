import { useState } from "react";
import MyTickets from "./MyTickets";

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
                    className={activeTab === "Upcoming events Calender" ? "active" : ""}
                    onClick={() => setActiveTab("Upcoming events Calender")}
                >
                    Upcoming events Calender
                </button>

            </div>

            {activeTab === "My Tickets" && (
                <MyTickets/>
            )}

            {activeTab === "Upcoming events Calender" && (
                <div>This is Upcoming events calnder</div>
            )}

        </div>
    );
}

export default MemberProfile;