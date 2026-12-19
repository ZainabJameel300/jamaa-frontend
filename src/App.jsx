import { Route, Routes, useMatch } from "react-router";
import Navbar from "./components/Navbar";
import SignupPage from "./pages/auth/SignupPage";
import Homepage from "./pages/Homepage";
import SignInPage from "./pages/auth/SigninPage";
import Profile from "./pages/Profile";
import TicketDetails from "./pages/TicketDetails";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const signInMatch = useMatch("/sign-in");
  const signUpMatch = useMatch("/sign-up");
  const isAuthPage = Boolean(signInMatch || signUpMatch);

  const routes = (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/sign-up" element={<SignupPage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/profile/:userId" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>
      <Route path="/tickets/:bookingId" element={<ProtectedRoute><TicketDetails/></ProtectedRoute>}/>
    </Routes>
  );

  if (isAuthPage) return routes;

  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-content">{routes}</main>
    </div>
  );
}

export default App;
