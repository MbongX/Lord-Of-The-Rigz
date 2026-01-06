import React from "react"
import {ProductProvider} from "./ProductContext.jsx"
import {CategoryProvider} from "./CategoryContext.jsx"
import {SupplierProvider} from "./SupplierContext.jsx"
import {UsersProvider} from "./UsersContext.jsx";
import {CartProvider} from "./CartContext.jsx";
import { ShoppingCartProvider } from "./ShoppingCartContext.jsx";


//wrapping all providers
export const AppProviders = ({children}) => {
    return (
    <UsersProvider>
        <ShoppingCartProvider>
            <ProductProvider>
                <CartProvider>
                    <CategoryProvider>
                        <SupplierProvider>
                            {children}
                        </SupplierProvider>
                    </CategoryProvider>
                </CartProvider>
            </ProductProvider>
        </ShoppingCartProvider>
    </UsersProvider>

    );
};

export default AppProviders;