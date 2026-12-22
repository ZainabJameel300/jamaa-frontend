import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Skeleton from "./Skeleton";

function ProtectedRoute({ children, requiredRole }) {
    const { loading, user } = useAuth();

    if (loading) {
        return (
            <div className="skeleton-page-shell skeleton-stack">
                <span className="skeleton-loading-label" role="status">Checking your session.</span>
                <Skeleton width="min(260px, 65%)" height={38} />
                <Skeleton width="min(340px, 85%)" height={16} />
                <Skeleton width="100%" height={160} />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/sign-in" />;
    }

    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to="/" replace />;
    }

    return children;
}


export default ProtectedRoute;
