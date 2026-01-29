/**
 * Mapper utility functions to convert IDs to names and vice versa
 * Used throughout the app to display readable names while working with IDs
 */

/**
 * Get category name by ID
 * @param {number} categoryId - The category ID
 * @param {array} categories - Array of category objects
 * @returns {string} Category name or 'Unknown'
 */
export const getCategoryName = (categoryId, categories) => {
    if (!categoryId || !categories || !Array.isArray(categories)) {
        return 'Unknown';
    }
    const category = categories.find(c => c.categoryID === categoryId);
    return category?.categoryName || 'Unknown';
};

/**
 * Get supplier name by ID
 * @param {number} supplierId - The supplier ID
 * @param {array} suppliers - Array of supplier objects
 * @returns {string} Supplier name or 'Unknown'
 */
export const getSupplierName = (supplierId, suppliers) => {
    if (!supplierId || !suppliers || !Array.isArray(suppliers)) {
        return 'Unknown';
    }
    const supplier = suppliers.find(s => s.supplierID === supplierId);
    return supplier?.supplierName || 'Unknown';
};

/**
 * Get category ID by name
 * @param {string} categoryName - The category name
 * @param {array} categories - Array of category objects
 * @returns {number} Category ID or null
 */
export const getCategoryId = (categoryName, categories) => {
    if (!categoryName || !categories || !Array.isArray(categories)) {
        return null;
    }
    const category = categories.find(c => c.categoryName === categoryName);
    return category?.categoryID || null;
};

/**
 * Get supplier ID by name
 * @param {string} supplierName - The supplier name
 * @param {array} suppliers - Array of supplier objects
 * @returns {number} Supplier ID or null
 */
export const getSupplierId = (supplierName, suppliers) => {
    if (!supplierName || !suppliers || !Array.isArray(suppliers)) {
        return null;
    }
    const supplier = suppliers.find(s => s.supplierName === supplierName);
    return supplier?.supplierID || null;
};
