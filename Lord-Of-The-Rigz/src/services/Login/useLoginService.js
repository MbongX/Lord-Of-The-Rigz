/*
* load api
*
* create function LoginUser
*
*
*
*
* */
//import hashService from '../CryptService/hashService.js';
//let hashService = require('../CryptService/hashService.js');
/*
import {useUsersContext} from "../../context/UsersContext.jsx";
import {rules as UsersService} from "../ValidationServices/validationServices.js";
const profileData = [];


export const loginService = {

  login: async (userEmail, userPassword) => {
    //let errors = [];
    try
    {
      const {loginUser,getUserById,error, loading} = useUsersContext();
      /*
      * start
      * validate userEmail
      * if valid
      * *return true
      * else
      * *return false
      *
      * validate Password
      * if valid
      * *return true
      * else
      * *return false
      *
      * perform final validation
      * if email && passowrd == true:
      * * console.log("Authentication successfully")
      * * return true
      * else
      * * console.log("Authentication failed! Incorrect email or password");
      * * return false
      * */

/*
      const userData = UsersProvider.getUserByEmail(userEmail);

      if (!userData)
      {
        console.error("No user data found.");
        return null;
      }

      switch (userData)
      {
        case userData.EmailAddress === "" || !userData.EmailAddress:
          errors.push("Email address not present");
          console.error("Error : Email address not present");
          break;
        case userData.Password === "" || !userData.Password:
          errors.push("Password not present");
          console.error("Error : Passwords not present");
          break;
        case userPassword !== userData.password:
          errors.push("Error : Supplied password and user data password do not match");
          console.error("Error : user and userdata password do not match");
          break;
        case userEmail !== userData.EmailAddress:
          errors.push("Error : Supplied password and user data password do not match");
          console.error("Error : user and userdata email do not match");

      }

      if (errors.length === 0)
      {
        //begin auth validations
        //clear errors
        errors.splice(0, errors.length);

        const validEmail = userData.EmailAddress.toString() === userEmail;
        const validPassword = hashService.validatePasswordHash(hashService.cryptPassword(userPassword), userData.password);

        if (!validEmail)
        {
          console.error("Authentication failed : Email invalid");
          errors.push("Authentication Error : Email invalid");
          return false;
        }
        else if (!validPassword)
        {
          console.error("Authentication failed : Password invalid");
          errors.push("Authentication Error : Password invalid");
          return false;
        }
        else
        {
          console.log("Authenticated Successfully");
          //return true; //should i return the response data ??
          return userDataRetriever(userData.userID);
        }
      }


      const authenticated = await loginUser(userEmail, userPassword);

      if (!authenticated)
      {
        console.error(authenticated.error.message);
        return null;
      }

      return authenticated;

    }
    catch (error)
    {
      console.log("Error validation user credentials: ",error);
      throw error;
    }
  },
};

//functions
async function userDataRetriever(userId)
{
  const {loginUser,getUserById,error, loading} = useUsersContext();
  //obtain user data
  const userData = await getUserById(userId);
  if (!userData)
  {
    console.error(`No user data found for user ${userId}.`);
    return null;
  }

  console.log(`User date Found for user ${userId}`);
  //either return a modified profile data array

  //or the entire response from api call
  return userData;
}



export default loginService;
*/

// services/Login/useLoginService.js
import { useCallback } from 'react';
import { useUsersContext } from '../../context/UsersContext.jsx';

export function useLoginService() {
  const { loginUser, getUserById } = useUsersContext();

  const login = useCallback(
      async (requestData) => {
        if (!loginUser) {
          throw new Error('loginUser is not available from UsersContext');
        }

        const authenticated = await loginUser(requestData);
        if (!authenticated) {
          return null;
        }
        return authenticated;
      },
      [loginUser]
  );

  const fetchUserById = useCallback(
      async (userId) => {
        if (!getUserById) {
          throw new Error('getUserById is not available from UsersContext');
        }
        const userData = await getUserById(userId);
        return userData || null;
      },
      [getUserById]
  );

  return { login, fetchUserById };
}

export default useLoginService;
