import React, {createContext, useContext, useState, useEffect, useCallback} from 'react';
import {categoriesServices} from "../services/api/Categories/categoriesServices.js";

const CategoryContext = createContext();

export const useProductContext = () => {

  const context = useContext(CategoryContext);
  if(!context)
  {
    throw new Error('useCategoryContext must be used within a CategoryProvider');
  }
  return context;
};

export const CategoryProvider = ({children}) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const getAllCategories = useCallback(async () => {
    try
    {
      setLoading(true);
      setErr(null);
      const data = await categoriesServices.getAllCategories();
      setCategories(Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : []);
    }
    catch (error)
    {
      setErr(error.message || "Failed to fetch categories");
      console.error("Error fetching categories:", error);
    }
    finally
    {
      setLoading(false);
    }
  }, []);

  // Optionally -> I can auto load categories when provider mounts
  useEffect(() => {
    getAllCategories();
  }, [getAllCategories()]);

  const getCategoryById = useCallback(async (id) => {
    try
    {
      setLoading(true);
      setErr(null);

      const data = await categoriesServices.getCategoryById(id);
      return data;
    }
    catch (error)
    {
      setErr(error.message || "Failed to fetch category");
      console.log("Error fetching product: ", error);
      return null;
    }
    finally
    {
      setLoading(false);
    }
  }, []);

  const createCategory = useCallback(async (createCategoryData) => {
    try
    {
      setErr(null);

      const data = await categoriesServices.createCategory(createCategoryData);
      setCategories([...categories,data]);
      return data;
    }
    catch (error)
    {
      setErr(error.message || "Failed to create new category" );
      console.error("Error creating category: ", error);
    }
    finally
    {
      setLoading(false);
    }
  },[categories]);

  const value = {
    categories,
    loading,
    err,
    getAllCategories,
    getCategoryById,
    createCategory,
  };

  return (
    <CategoryContext.Provider value={value}>
      {children}
    </CategoryContext.Provider>
  );
};