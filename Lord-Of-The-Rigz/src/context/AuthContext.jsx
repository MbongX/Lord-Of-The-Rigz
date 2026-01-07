import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, {setAccessToken,clearAccessToken} from "../services/api/api.js";
import {usersServices} from "../services/api/Users/usersServices.js";
import usersService from "../services/api/Auth/authService.js";

const STORAGE_KEY = 'auth';  // this will be used for storing { token, profile }

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// JWT decode helper without external deps

const decodeJwt = (token) => {
    try
    {
        const parts = token.split('.'); //splitting token a the period char

        if (parts.length !== 3) return null; //Caters for invalid token

        const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/'); // Replace with + and /
        const json = decodeURIComponent(
            atob(payload)
                .split('')
                .map(c => '%' + (c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
            );

        return JSON.parse(json);
    }
    catch (err)
    {
        console.error('Error, occurred when decoding token', err);
        return null;
    }
};

export const AuthProvider = ({children}) => {
    const [userData, setUserData] = useState(null); // this will be used to store decoded user info || decoded minimal profile/claims
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState(null); //this is for raw access token

    //login = asyn

    //first load from localstorage on mount
    useEffect(() => {
      try
      {
          const raw = localStorage.getItem(STORAGE_KEY);

          if (raw)
          {
              const {token: storedToken, profile} = JSON.parse(raw);

              if (storedToken)
              {
                  setToken(storedToken);
                  setAccessToken(storedToken); // configure for api client access
              }

              if(profile) setUserData(profile);
          }
      }
      catch (err)
      {
          console.warn("Failed to load auth token from storage: ", err);
          localStorage.removeItem(STORAGE_KEY);
      }
      finally {
          setLoading(false);
      }
    },[]);

    //Persist token + profile to localstorage and set the api header
    const persist = useCallback((newToken, profile) => {
        setToken(newToken);
        setUserData(profile||null);

        if (newToken) setAccessToken(newToken); // if true persist it as the AccessToken
        else clearAccessToken();

        try
        {
            if (newToken || profile)
            {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({token: newToken, profile}));
            }
            else
            {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        catch (err)
        {
            console.warn("Failed to persist auth : ", err);
        }
    }, []);

    //Login: => call the userServices (or api) and persist token/profile
    const login = useCallback(async (credentials) => {
        setLoading(false);
        try
        {
            // Note structure according to backend structure
            // expected: {accessToken, profile} or {token, user}

            const result = await usersService.login(credentials);
            const accessToken = result?.accessToken || result?.token;
            const profile = result?.profile || result?.user || null;

            //let's check the data from the response data
            if(!accessToken) throw new Error("No access token returned from login");

            // if profile not returned => we will try to decode the token
            const decoded = profile || decodeJwt(accessToken) || null

            // filter out data to withhold non-sensitive data
            const safeProfile = decoded
                ? {
                    sub: decoded.sub,
                    email: decoded.email,
                    name: decoded.name,
                    roles: decoded.roles,
                  }
                : profile;

            persist(accessToken, safeProfile); //persisting the Token and userdata to localstorage

            return { success: true, profile: safeProfile};
        }
        catch (err)
        {
            console.error("Login failed :  ", err);
            return { success: false, error: err }; //return error message and success state
        }
        finally
        {
            setLoading(false);
        }
    }, [persist]);

    //what to do when the user logs out => clear Accesstoken from storage

    // logout: clear everything
    const logout = useCallback(() => {
        persist(null,null); // persist nulls => our way of clearing any persisted data
        clearAccessToken();
    }, [persist]);

    // updating profile locally and persisiting ==> this is useful after profile edits
    const updateProfile = useCallback((patch) => {
        const next = {...(userData || {}), ...patch};

        setUserData(next);

        try
        {
            //get local token and update with latest changes/edits
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsedData = JSON.parse(raw);
            parsedData.profile = next;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsedData));
        }
        catch (err)
        {
            console.warn("Failed to update profile in storage: ", err);
        }
    }, [userData]);

    //obtain Access Token
    const getAccessToken = useCallback(() => token, [token]);

    const value = {
        userData,
        token,
        loading,
        isAuthenticated: Boolean(token),
        login,
        logout,
        updateProfile,
        getAccessToken,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

};