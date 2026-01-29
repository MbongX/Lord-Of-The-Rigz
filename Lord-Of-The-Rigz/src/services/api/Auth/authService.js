import api, {setAccessToken,clearAccessToken} from "../api.js";

const parseError = (err) => {
    if (err?.response?.data) return err.response.data;
    if (err?.message) return err.message;
    return "Unknown error";
};

const AuthService = { // Login: server must set httpOnly refresh cookie and return { accessToken, expiresAt? }
    login: async (requestData) => {
        try {
            const response = await api.post("/users/login", requestData);
            const data = response.data;
            const token = data?.accessToken || data?.AccessToken || data?.token;
            if (!token)
            {
                throw new Error("No access token returned from server");
            }
            setAccessToken(token);
            return data;
        }
        catch (error)
        {
            throw parseError(error);
        }
    },
// Register: server sets refresh cookie and returns access token
    register: async (requestData) => {
        try
        {
            const response = await api.post("/users/register", requestData);
            const data = response.data;
            const token = data?.accessToken || data?.AccessToken || data?.token;
            if (!token)
            {
                throw new Error("No access token returned from server");
            }
            setAccessToken(token);
            return data;
        } catch (error)
        {
            throw parseError(error);
        }
    },
// Refresh: call refresh endpoint (cookie sent automatically). Returns new access token.
    refresh: async () => {
        try
        {
            const response = await api.post("/users/refresh");
            const data = response.data;
            const token = data?.accessToken || data?.AccessToken || data?.token;
            if (!token)
            {
                clearAccessToken();
                throw new Error("No access token returned on refresh");
            }
            setAccessToken(token);
            return data;
        }
        catch (error)
        {
            clearAccessToken();
            throw parseError(error);
        }
    },
// Revoke / logout: server revokes refresh token and clears cookie
    revoke: async () => {
        try
        {
            const response = await api.post("/users/revoke");
            clearAccessToken();
            return response.data;
        }
        catch (error)
        {
            clearAccessToken();
            throw parseError(error);
        }
    },
// Clear local token only
    clearLocal: () => {
        clearAccessToken();
    },
};

export default AuthService;