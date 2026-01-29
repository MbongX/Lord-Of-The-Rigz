import api from "../api.js"
import productServices from "../Products/productServices.js";

const errors = [];
export const usersServices = {
    //Methods
    //Gets
    getAllUsers: async() => {
        const response = await api.get('/users/all');
        return response.data;
    },
    getUserById: async (id) => {
        const response = await api.get(`users/uid=${id}`);
        return response.data;
    },
    getUserByEmail: async (email) => {
        //using encodeURIComponent to send email on route and avoid malformed request
        const response = await api.get(`users/uid/${encodeURIComponent(email)}`);
        return response.data;
    },
    //posts
    loginUser: async (requestData) => {
        /*const emailValid = requestData.emailAddress.includes("@");
        const passwordValid = requestData.Password.length > 8;

        if (!emailValid || !passwordValid)
        {
          console.error("Invalid email address or password!");
          return false;
        }*/
        /*
        const formData = new FormData();
        formData.append("EmailAddress", requestData.EmailAddress);
        formData.append("Password", requestData.Password);*/
        const request = await api.post("users/login", requestData);
        return request.data;
    },


    registerUser: async (requestData) => {
        //vallidationChecks
        switch (requestData)
        {
          case !requestData.FirstName:
          case !requestData.Lastname:
          case !requestData.IDNumber:
          case !requestData.Passport:
          case !requestData.DOB:
          case !requestData.EthnicGroup:
          case !requestData.Gender:
          case !requestData.ContactNumber:
          case !requestData.EmailAddress:
          case !requestData.Username:
          case !requestData.Password:
              errors.push("Firstname, Fastname, ID Number/Passport Number, Date of birth,Ethnic group, Gender, Contact number, Email address, Username, and Password is required");
              break;

        }

        if (errors.length > 0)
        {
          console.log("Error required fields not provided: ",errors.toString());
          return false;
        }
        //compile formData
        /*
        const formData = new FormData();

        formData.append("Firstname", requestData.Firstname);
        formData.append("MiddleName", requestData.MiddleName || "");
        formData.append("Lastname", requestData.Lastname);
        formData.append("IDNumber", requestData.IDNumber);
        formData.append("PassportNumber", requestData.PassportNumber);
        formData.append("DOB", requestData.DOB);
        formData.append("EthnicGroup", requestData.EthnicGroup);
        formData.append("Gender", requestData.Gender);
        formData.append("EmailAddress", requestData.EmailAddress);
        formData.append("ContactNumber", requestData.ContactNumber);
        formData.append("Username", requestData.Username);
        formData.append("Password", requestData.Password);
*/
        // Debug
        console.log("=== FormData content ===");
/*
        for (let [key, value] of requestData.entries())
        {
          console.log(`${key}: ${value}`);
        }
        */
        console.log("=== Request Data Dump ===");
        console.log(requestData);

        try
        {
          const response = await api.post('users/register',requestData, {headers: {'Content-Type': 'application/json'},});
          console.log("User Registration post request response data : ", response.data);
          return response.data;
        }
        catch (error)
        {
          console.error(`Error in registering user '${requestData.Username}' :`, error);
          throw error;
        }
    },

    //puts
    updateUser: async (id, requestData) => {
     const response = await api.put(`users/uid=${id}`, requestData);
     return response.data;
    },
    //PATCH
    updateAccountStatus: async (requestData) => {
        const response = await api.patch('users/update-account-status', requestData);
        return response.data;
    }

};

export default usersServices;