import api from "../../api.js";

export const suppliersServices =  {
  // Methods
  // Get Endpoints
  getAllSuppliers: async () => {
    const response = await api.get("suppliers/all");
    return response.data;
  },
  getSupplierById: async (supplier_id) => {
    const response = await api.get(`suppliers/sid=${supplier_id}`);
    return response.data;
  },

  // Post Endpoints
  registerNewSupplier: async (registerSupplerData) => {
    const response = await api.post("suppliers/register", registerSupplerData, {
      header: {'Content-Type':'application/json'},
    });
    return response.data;
  },
  // Put Endpoints
  updateSupplierById: async (supplier_id, updateSupplierData) => {
    const response = await api.put(`supliers/sid=${supplier_id}`, updateSupplierData, {
     header: {'Content-Type': 'application/json'},
    });
    return response.data;
  },
  // Patch Endpoints

  // Delete Endpoints
  removeSupplierById: async (supplier_id) => {
      const response = await api.delete(`suppliers/sid=${supplier_id}`);
      return response.data;
  },
};