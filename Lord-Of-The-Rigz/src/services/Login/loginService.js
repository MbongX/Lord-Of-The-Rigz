/*
* load api
*
* create function LoginUser
*
*
*
*
* */
const hashService = require('../CryptService/HashService.js');
import UserContext from "../../context/UsersContext.jsx";

//functions
export async const userDataRetriever(userId)


export async function loginValidator(userEmail,userPassword,userId)
{
  //const api = userApiClient();
  let errors = [];
  try
  {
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


    const userData = UserContext.getUserById(userId);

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
        error.push("Authentication Error : Email invalid");
        return false;
      }
      else if (!validPassword)
      {
        console.error("Authentication failed : Password invalid");
        error.push("Authentication Error : Password invalid");
        return false;
      }
      else
      {
        console.log("Authenticated Successfully");
        return true; //should i return the response data ??
      }
    }
  }
  catch (error)
  {
    console.log("Error validation user credentials: ",error);
    throw error;
  }
}