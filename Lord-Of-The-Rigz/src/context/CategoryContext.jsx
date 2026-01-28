import React, {createContext, useContext, useState, useEffect, useCallback} from 'react';
import {categoriesServices} from "../services/api/Categories/categoriesServices.js";

const CategoryContext = createContext();

export const useCategoryContext = () => {
  const context = useContext(CategoryContext);
  if(!context) {
    throw new Error('useCategoryContext must be used within a CategoryProvider');
  }
  return context;
};

export const CategoryProvider = ({children}) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const getAllCategories = useCallback(async () => {
    try {
      console.log("📞 getAllCategories() called");
      setLoading(true);
      setErr(null);

      // Try to fetch from API
      try {
        const data = await categoriesServices.getAllCategories();
        console.log("✅ Categories API Response:", data);

        let processedData = [];
        if (Array.isArray(data)) {
          processedData = data;
        } else if (data?.data && Array.isArray(data.data)) {
          processedData = data.data;
        }

        console.log("✅ Processed Categories:", processedData);
        setCategories(processedData);
        console.log("✅ Categories state set to:", processedData);
      } catch (apiError) {
        console.warn('API not available, using mock categories:', apiError);
        // Mock categories for testing
        const mockCategories = [
          { categoryID: 1, categoryName: "Peripherals" },
          { categoryID: 2, categoryName: "Monitors" },
          { categoryID: 3, categoryName: "Components" }
        ];
        setCategories(mockCategories);
      }

    } catch (error) {
      console.error("❌ Error fetching categories:", error);
      setErr(error.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log("🚀 CategoryProvider mounted");
    getAllCategories();
  }, []);

  const getCategoryById = useCallback(async (id) => {
    try {
      setLoading(true);
      setErr(null);
      const data = await categoriesServices.getCategoryById(id);
      return data;
    } catch (error) {
      setErr(error.message || "Failed to fetch category");
      console.log("Error fetching category: ", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategory = useCallback(async (createCategoryData) => {
    try {
      setErr(null);
      const data = await categoriesServices.createCategory(createCategoryData);
      setCategories([...categories, data]);
      return data;
    } catch (error) {
      setErr(error.message || "Failed to create new category");
      console.error("Error creating category: ", error);
    } finally {
      setLoading(false);
    }
  }, [categories]);

  //
  useEffect(() => {
    console.log("📤 Categories state updated:", categories);
  }, [categories]);

  const value = {
    categories,
    loading,
    err,
    getAllCategories,
    getCategoryById,
    createCategory,
  };

  console.log("📤 CategoryProvider providing value:", value);

  return (
      <CategoryContext.Provider value={value}>
        {children}
      </CategoryContext.Provider>
  );
};
