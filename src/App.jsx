import { Route, Routes, useMatch } from "react-router";
import Navbar from "./components/Navbar";
import SignupPage from "./pages/auth/SignupPage";
import Homepage from "./pages/Homepage";
import SignInPage from "./pages/auth/SigninPage";
import Profile from "./pages/Profile";
import TicketDetails from "./pages/TicketDetails";
import PaymentReturnPage from "./pages/PaymentReturnPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateEventPage from "./pages/event/CreateEventPage";
import BrowseEventsPage from "./pages/event/BrowseEventsPage";
import EventDetailsPage from "./pages/event/EventDetailsPage";
import PersonalityTest from "./pages/question/PersonalityTest";
import PersonalityQuestions from "./pages/question/PersonalityQuestions";
import PersonalityResults from "./pages/question/PersonalityResults";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminBookings from "./pages/admin/AdminBookings";
import EditEventPage from "./pages/event/EditEventPage";

import Chat from "./pages/chat";
function App() {
  const signInMatch = useMatch("/sign-in");
  const signUpMatch = useMatch("/sign-up");
  const testMatch = useMatch("/personality-test");
  const questionsMatch = useMatch("/personality-test/questions");
  const resultsMatch = useMatch("/personality-test/results");
  const isStandalonePage = Boolean(signInMatch || signUpMatch || testMatch || questionsMatch);

  const routes = (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/sign-up" element={<SignupPage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/personality-test" element={<ProtectedRoute><PersonalityTest /></ProtectedRoute>} />
      <Route
        path="/personality-test/questions"
        element={<ProtectedRoute><PersonalityQuestions /></ProtectedRoute>}
      />
      <Route path="/profile/:userId" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>
      <Route path="/tickets/:bookingId" element={<ProtectedRoute><TicketDetails/></ProtectedRoute>}/>
      <Route path="/room/:roomId" element={<Chat />} />
    </Routes>
  );

  if (isStandalonePage) return routes;

  return (
    <div className={resultsMatch ? "app-layout app-layout--personality-results" : "app-layout"}>
      <Navbar />

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/sign-up" element={<SignupPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/event" element={<BrowseEventsPage />} />
          <Route path="/event/create" element={<ProtectedRoute><CreateEventPage /></ProtectedRoute>} />
          <Route path="/event/:eventId/edit" element={<ProtectedRoute><EditEventPage /></ProtectedRoute>} />
          <Route path="/event/:eventId" element={<EventDetailsPage />} />
          <Route path="/payment/return" element={<ProtectedRoute><PaymentReturnPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>
          <Route
            path="/personality-test/results"
            element={<ProtectedRoute><PersonalityResults /></ProtectedRoute>}
          />
          <Route path="/profile/:userId" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>
          <Route path="/tickets/:bookingId" element={<ProtectedRoute><TicketDetails/></ProtectedRoute>}/>
          <Route path="/chat/:roomId" element={<Chat />} />
          <Route path="/room/:roomId" element={<Chat />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
