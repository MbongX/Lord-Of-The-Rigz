import {createContext, useContext, useState, useCallback, useEffect} from "react"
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
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  // Endpoint Provider
  const getAllSuppliers = useCallback(async () => {
    try
    {
      setLoading(true);
      setErr(null);
      console.log("📞 getAllSuppliers() called from Supplier Context");
      const data = await suppliersServices.getAllSuppliers();
      setSuppliers(Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : []);
      console.log("📤 Get All Suppliers Data Dump From Context: ",data);
      return data;
    }
    catch (error)
    {
      setErr(error.message || "Failed to fetch suppliers");
      console.error("Error fetching suppliers : ", error);
    }
    finally
    {
      setLoading(false);
    }
  }, []);

  //auto load suppliers on mount
  useEffect(() => {
    getAllSuppliers();
  }, [getAllSuppliers]);


  const getSupplierById = useCallback(async (id) => {
    try
    {
      setLoading(true);
      setErr(null);

      const data = await suppliersServices.getSupplierById(id);
      return data;
    }
    catch (error)
    {
      setErr(error.message || "Failed to fetch suppliers");
      console.error("Error fetching suppliers : ", error);
      return null;
    }
    finally
    {
      setLoading(false);
    }
  },[]);

  const registerNewSupplier = useCallback(async (registerSupplerData) => {
    try
    {
      //setLoading(true);
      setErr(null);

      const data = await suppliersServices.registerNewSupplier(registerSupplerData);
      setSuppliers([...suppliers, data]);
      return data;
    }
    catch (error)
    {
      setErr(error.message || "Failed to register supplier");
      console.error("Error registering suppliers : ", error);
      return null;
    }
    finally
    {
      setLoading(false);
    }
  }, [suppliers]);

  const updateSupplierById = useCallback(async (id,updateSupplierData) => {
    try
    {
      //setLoading(true);
      setErr(null);

      const data = await suppliersServices.updateSupplierById(id, updateSupplierData);
      setSuppliers(suppliers.map(c => c.SupplierID === id ? data : c));
      return data;
    }
    catch (error)
    {
      setErr(error.message || "Failed to update supplier");
      console.error("Error updating suppliers : ", error);
      return null;
    }
    finally
    {
      setLoading(false);
    }
  },[suppliers]);

  const removeSupplierById = useCallback(async (id) =>{
    try
    {
      //setLoading(true);
      setErr(null);
      await suppliersServices.removeSupplierById(id);
      setSuppliers(suppliers.filter((s) => s.SupplierID !== id));
      return true; //successful removal
    }
    catch (error)
    {
      setErr(error.message || "Failed to remove supplier");
      console.error("Error removing suppliers : ", error);
      return false;
    }

  },[suppliers]);

  const value = {
    suppliers,
    loading,
    err,
    getAllSuppliers,
    getSupplierById,
    registerNewSupplier,
    updateSupplierById,
    removeSupplierById,
  };

  return (
      <SupplierContext.Provider value={value}>
        {children}
      </SupplierContext.Provider>
  );
};