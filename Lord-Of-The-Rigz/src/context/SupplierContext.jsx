import {createContext, useContext,useState,useCallback} from "react"
import {suppliersServices} from "../services/api/Suppliers/suppliersServices.js";

const SupplierContext = createContext();

export const useSupplierContext = () => {

  const context = useContext(SupplierContext);

  if (!context)
  {
    throw new Error("useSupplierContext must be used within a SupplierContext");
  }

  return context;
};

export const SupplierProvider = ({children}) => {
  const [supplier, setSupplier] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  // Endpoint Provider
  const getAllSuppliers = useCallback(async () => {
    try
    {
      setLoading(true);
      setErr(null);

      const data = await suppliersServices.getAllSuppliers();
      setSupplier(Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : []);
    }
    catch (error)
    {
      setErr(error.message || "Failed to fetch suppliers");
      console.error("Error fetching suppliers");
    }
    finally
    {
      setLoading(false);
    }
  }, []);

  const getSupplierById = useCallback(async (id) => {
    try
    {
      setLoading(true);
      setErr(null);


    }
  },[supplier]);

};