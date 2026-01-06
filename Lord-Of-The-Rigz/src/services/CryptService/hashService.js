/*
*
* This will only store functions to hash a password and validate a password hash => for login
* hash to use is bcrypt
*
* */
import bcrypt from 'bcrypt';
//const bcrypt = require('bcrypt');
const saltRounds = 13;
let passString;
let hashedPassword;
let matchedPassword;

export const hashService = {
    cryptPassword: async (password) => {
        try
        {
            passString = password;
            hashedPassword = await bcrypt.hash(password, saltRounds);

            //debugging purposes
            console.log("Hashed Password : ", hashedPassword);
            return hashedPassword;
        }
        catch(err)
        {
            console.error("Error encrypting passowrd: ",err);
            throw err;
        }
    },

    validatePasswordHash: async (userProvidedPassword, storedPassword) => {
        try
        {
            hashedPassword = userProvidedPassword;
            const match = await bcrypt.compare(hashedPassword, storedPassword);
            if (match)
            {
                matchedPassword = match;
                console.log("Valid password: Passwords match" );
                return matchedPassword;
            }
            else
            {
                console.log("Password doesn't match! Authentication failed.");
                return false;
            }
        }
        catch (err)
        {
            console.error("Error validating passwords: ", err);
            throw err;
        }
    },
};

export default hashService;