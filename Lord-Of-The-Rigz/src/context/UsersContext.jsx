import {createContext,useContext,useState,useCallback, useEffect} from "react";
import {usersServices} from "../services/api/Users/usersServices.js";
import {data} from "react-router-dom";

const UsersContext = createContext();

export const useUsersContext = () => {
    const context = useContext(UsersContext);
    if(!context)
    {
      throw new Error("useUsersContext must be used within a UserProvider context");
    }
    return context;
};

export const UsersProvider = ({children}) => {
    const [users,setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getAllUsers = useCallback(async () => {
      try
      {
        setLoading(true);
        setError(null);

        const data = await usersServices.getAllUsers();
          setUsers(data);
        return data;

      }
        catch (error)
      {
            setError(error);
            console.error("Error fetching users ", error);
      }
      finally
      {
          setLoading(false);
      }
    }, []);

    useEffect(() => {
        //debugging
        console.log("UsersProvider mounted");
        getAllUsers();
    },[getAllUsers]);

    const getUserById = useCallback(async (id) => {
        try
        {
          setLoading(true);
          setError(null);

          const data = await usersServices.getUserById(id);
          return data;
        }
        catch (error)
        {
          setError(error.message || "Failed to fetch user");
          console.error("Error fetching user : ", error);
          return null;
        }
        finally
        {
            setLoading(false);
        }
    }, []);

    const getUserByEmail = useCallback(async (email) => {
        try
        {
            setLoading(true);
            setError(null);

            const data = await usersServices.getUserByEmail(email);
            return data;
        }
       catch (error)
        {
            setError(error.message || "Failed to fetch user by email");
            console.error("Error fetching users ", error);
            return null;
        }
        finally
        {
            setLoading(false);
        }
    }, []);

    const loginUser = useCallback(async (requestData) => {
        try
        {
            setLoading(true);
            setError(null);
            const data = await usersServices.loginUser(requestData);
            return data;

        }
        catch (error)
        {
            setError(error.message || "Failed to login user");
            console.error("Error occurred when logging in user ", error);
            return null;
        }
        finally
        {
            setLoading(false);
        }
    }, []);

    const registerUser = useCallback(async (requestData) => {
        try
        {
            const data = await usersServices.registerUser(requestData);
            setUsers(prevUsers => [...prevUsers, data]);
            return data;
        }
        catch (error)
        {
            setError(error.message || "Failed to register user");
            console.error("Error registering user");
            throw error;
        }
    });

    const updateUserById = useCallback(async (id,requestData) => {
        try
        {
            setError(null);

            const data = await usersServices.updateUser(id,requestData);
            setUsers(prevUsers => prevUsers.map(u => u.userID === id ? data : u));
            return data;

        }
        catch (error)
        {
            setError(error.message || "Failed to update user");
            console.error("Error updating user: ", error);
            return null;
        }
    }, []);

    const updateAccountStatus = useCallback(async (requestData) => {
        try
        {
            setError(null);

            const data = await usersServices.updateAccountStatus(requestData);
            setUsers(prevUsers => prevUsers.map(u => u.userID === requestData.userID ? data : u))
            return data;
        }
        catch(error)
        {
            setError(error.message || "Failed to update account status");
            console.error("Error updating account status: ", error);
            return null;
        }
    }, [])

    const value = {
        users,
        loading,
        error,
        getAllUsers,
        getUserById,
        getUserByEmail,
        loginUser,
        registerUser,
        updateUserById,
        updateAccountStatus
    };

    return (
        <UsersContext.Provider value={value}>
            {children}
        </UsersContext.Provider>
    );
};
