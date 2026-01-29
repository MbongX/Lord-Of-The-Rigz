//Defining reusable rules per form

export const rules = {
    //Product Registration Form
    /*        ProductName: "",
        Category: "",
        Supplier: "",
        Description: "",
        Quantity: "",
        Price: "",
        isActive: true,
        Image: null,*/
    product: {
        ProductName: [
          //validation rules or checker here
          (v) => v && (v.trim() && (v.length > 0)) !== "" ? null : "Product Name is required",
          (v) => v && v.length > 1 && v.trim().length < 101 ? null : "Product Name should be greater than 2 and less than 100 characters long",
          (v) => v && (v.trim()).length < 100 ? null : "Product Name should be less than 100",
        ],
        Category: [
          (v) => v && v.trim() !== "" ? null : "Category is required",
        ],
        Supplier: [
          (v) => v && v.trim() && v.length() !== "" ? null : "Supplier is required",
        ],
        ProductDescription: [
          (v) => v && v.trim() !== "" ? null : "Description is required",
          (v) => ((v && v.trim() !== "") && (v && (v.trim()).length < 19)) ? null : "Description should be less than 20 characters long",
          (v) => ((v && v.trim() !== "") && (v && (v.trim()).length > 500)) ? null : "Description should be less than 500 characters long",
        ],
        StockQuantity: [
            (v) => v && v.trim() !== "" ? null : "Quantity is required",
            (v) => v < 1 ? null : "Quantity must be at least 1",
            //stock cannot exceed 100
            (v) => v > 100 ? null : "Quantity cannot be greater than 100",
        ],
        Price: [
            (v) => v > 0 && v < 499999 ? null : "Price range must greater than 0 and less than 500 000",
        ],
    },
};