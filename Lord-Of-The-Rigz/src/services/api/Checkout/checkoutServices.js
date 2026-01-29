import api from "../api";

export const checkoutServices = {
    checkout(walletAccountId) {
        return api.post(`/checkout/${walletAccountId}`);
    }
};
