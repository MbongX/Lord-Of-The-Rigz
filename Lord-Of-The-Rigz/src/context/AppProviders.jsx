import React from "react"
import {ProductProvider} from "./ProductContext.jsx"
import {CategoryProvider} from "./CategoryContext.jsx"
import {SupplierProvider} from "./SupplierContext.jsx"
import {UsersProvider} from "./UsersContext.jsx";
import {CartProvider} from "./CartContext.jsx";
import {ShoppingCartProvider} from "./ShoppingCartContext.jsx";
import {AuthProvider} from "./AuthContext.jsx"
import {OrderProvider} from "./OrderContext.jsx"
import {WalletsProvider} from "./WalletContext.jsx";
import RegistrationWrapper from "../components/Common/Auth/RegistrationWrapper.jsx";

export const AppProviders = ({children}) => {
    return (
            <AuthProvider>
                <UsersProvider>
                    <WalletsProvider>
                        <ProductProvider>
                            <ShoppingCartProvider>
                                <OrderProvider>
                                    <CartProvider>
                                        <CategoryProvider>
                                            <SupplierProvider>
                                                <RegistrationWrapper>
                                                    {children}
                                                </RegistrationWrapper>
                                            </SupplierProvider>
                                        </CategoryProvider>
                                    </CartProvider>
                                </OrderProvider>
                            </ShoppingCartProvider>
                        </ProductProvider>
                    </WalletsProvider>
                </UsersProvider>
            </AuthProvider>
    );
};

export default AppProviders;
