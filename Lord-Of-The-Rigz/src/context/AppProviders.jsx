import React from "react"
import {ProductProvider} from "./ProductContext.jsx"
import {CategoryProvider} from "./CategoryContext.jsx"
import {SupplierProvider} from "./SupplierContext.jsx"
import {UsersProvider} from "./UsersContext.jsx";
import {CartProvider} from "./CartContext.jsx";
import {ShoppingCartProvider} from "./ShoppingCartContext.jsx";
import {AuthProvider} from "./AuthContext.jsx"
import {OrderProvider} from "./OrderContext.jsx"
import {WalletProvider} from "./WalletContext.jsx";
import {PrimeReactProvider} from 'primereact/api'; // used to wrap the entire application using the PrimeReactContext

//wrapping all providers
export const AppProviders = ({children}) => {
    return (
        <PrimeReactProviders value={{ unstyled: true }}>
            <AuthProvider>
                <UsersProvider>
                    <WalletProvider>
                        <ShoppingCartProvider>
                            <OrderProvider>
                                <ProductProvider>
                                    <CartProvider>
                                        <CategoryProvider>
                                            <SupplierProvider>
                                                {children}
                                            </SupplierProvider>
                                        </CategoryProvider>
                                    </CartProvider>
                                </ProductProvider>
                            </OrderProvider>
                        </ShoppingCartProvider>
                    </WalletProvider>
                </UsersProvider>
            </AuthProvider>
        </PrimeReactProviders>
    );
};

export default AppProviders;