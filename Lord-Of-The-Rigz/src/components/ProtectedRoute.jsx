import React from "react";
import { Navigate } from "react-router-dom";
import { useAuthLegacy } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, requireFundedWallet = false }) {
    const { isAuthenticated, wallet } = useAuthLegacy();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requireFundedWallet) {
        const balance = Number(wallet?.Balance || 0);
        if (balance < 1000) {
            return <Navigate to="/wallet/topup" replace />;
        }
    }

    return children;
}




/*import React from "react";
import {useAuth0} from "@auth0/auth0-react";
import {Navigate, useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext.jsx";
import "./ProtectedRoute.css";

export const ProtectedRoute = ({children, redirectToProfile = false}) => {
    const { isAuthenticated: auth0Authenticated, isLoading } = useAuth0();
    const {user: localUser,loading: localLoading, isAuthenticated:localIsAuthenticated} = useAuth();

    const loading = isLoading || localLoading;
    const isAuthenticated = auth0Authenticated || localIsAuthenticated;
    const location = useLocation();

    // Showing loading state while checking authentication
    if(loading)
    {
      return (
          <div className="loading-container">
              <div className="loading-content">
                  <span className="loading-text">INITIALIZING SYSTEM...</span>
              </div>
          </div>
      );
    }

    // When not authenticated => redirect to home(note: or login if it is to be implemented)
    if (isAuthenticated)
    {
        return <Navigate to="/" replace state={{from: location}} />
    }

    // in the case where the caller asked to be redirected to profile (will use this for a root protected route)
    if (redirectToProfile)
    {
        //derive a stable identifier for the profile rout here
        const username = localUser?.username || localUser?.name || localUser?.email || localUser.sub; //=> TODO: frontend

        // Fallback to a generic dashboard if not identifier found
        const profilePath = username ? `profile/${encodeURIComponent(username)}` : "dashboard";

        //once done building our route we can safely redirect user
        return <Navigate to={profilePath} replace />;



    }
/*
    // If user is NOT authenticated, redirect to home
    if (!isAuthenticated) {
        return <Navigate to="/" replace />
    }
*/
    // Authenticated and not redirecting: render protected children
  /*  return <>{children}</>

};
*/