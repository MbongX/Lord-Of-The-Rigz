import React from "react"
import {ProductProvider} from "./ProductContext.jsx"
import {CategoryProvider} from "./CategoryContext.jsx"
import {SupplierProvider} from "./SupplierContext.jsx"
import {CartProvider} from "./CartContext.jsx"

//wrapping all providers
export const AppProviders = ({children}) => {
    return (
        <ProductProvider>
            <CartProvider>
                <CategoryProvider>
                    <SupplierProvider>
                        {children}
                    </SupplierProvider>
                </CategoryProvider>
            </CartProvider>
        </ProductProvider>
    );
};

export default AppProviders;