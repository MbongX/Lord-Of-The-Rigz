export const rules = {
    //rules definition
    product: {
      ProductName:[
        (v) => v && v.trim() !== "" ? null : "Product nam is required",
       // (v) => (v.trim() !== "") && (v.length > 2 && v.lengt < 101) ? null : "Product Name must be between 2 and 100 characters"
      ],
      CategoryID: [
          (v) => v && String(v).trim() !== "" ? null : "Category is required",
          //(v) => Number(v) > 0 ? null : "Invalid category selection",
      ],
      SupplierID: [
          (v) => v && String(v).trim() !== "" ? null : "Supplier is required",
      ],
      ProductImage: [

      ],
      ProductDescription: [
        (v) => v && v.trim() !== "" ? null : "Product description is required",
        (v) => (v && v.trim() !== "") && (v.length >= 20 && v.length < 501) ? null : "Product Description must be between 20 and 500 characters"
      ],
      Price: [
        (v) => ((v > 0) && (v < 500000)) ? null : "Price range must be between 0 - 499999",
      ],
      StockQuantity: [
        (v) => ((v > 0) && (v < 500000)) ? null : "Price range must be between 0 - 499999",
      ],
      isActive: [

      ],
    },

    login: {

    },

    userRegistration: {

    },
};

export const validateForm = (form, rules) => {
    const errors = {};

    for (const field in rules)
    {
      for (const rule of rules[field])
      {
        const error = rule(form[field]);
        if (error)
        {
          errors[field] = error;
          break; // this will stop at first error per field
        }
      }
    }
    return errors;
};