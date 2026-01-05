import React from "react";
import {useAuth0} from "@auth0/auth0-react";
import {Navigate} from "react-router-dom";
import "./ProtectedRoute.css";

export const ProtectedRoute = ({children}) => {
    const { isAuthenticated, isLoading } = useAuth0();

    // Showing loading state while checking authentication
    if(isLoading)
    {
      return (
          <div className="loading-container">
              <div className="loading-content">
                  <span className="loading-text">INITIALIZING SYSTEM...</span>
              </div>
          </div>
      );
    }

    // If user is NOT authenticated, redirect to home
    if (!isAuthenticated) {
        return <Navigate to="/" replace />
    }

    // If user IS authenticated, show the protected content
    return <>{children}</>

};