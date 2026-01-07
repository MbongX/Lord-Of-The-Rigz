import React, { createContext, useContext, useState, useEffect } from 'react';
import api, {setAccessToken,clearAccessToken} from "../services/api/api.js";
import {usersServices} from "../services/api/Users/usersServices.js";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = {(children)} => {
    const [userData, setUserData] = useState(null); // this will be used to store decoded user info
    const [loading, setLoading] useState(false);

    login = asyn
};