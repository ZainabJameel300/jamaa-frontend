import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, requiredRole }) {
    const { loading, user } = useAuth();

    if (loading) return <p>Loading...</p>;

    if (!user) {
        return <Navigate to="/sign-in" />;
    }

    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to="/" replace />;
    }

    return children;
}


export default ProtectedRoute;
