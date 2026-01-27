import { useEffect, useState } from "react";
import { orderServices } from "../../../../services/api/Orders/orderServices.js";
import { useAuthLegacy } from "../../../../context/AuthContext.jsx";

export default function OrderHistoryPage() {
    const { wallet } = useAuthLegacy();
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        if (!wallet) return;

        orderServices
            .getOrdersByWallet(wallet.WalletID)
            .then(res => setOrders(res.data));
    }, [wallet]);

    return (
        <div className="order-history">
            <h1>Order History</h1>

            {orders.map(order => (
                <div key={order.orderID} className="order-card">
                    <h3>Order #{order.orderID}</h3>
                    <p>Date: {new Date(order.createdDateTime).toLocaleString()}</p>
                    <p>Total: R{order.totalAmount.toFixed(2)}</p>

                    {order.items.map(item => (
                        <div key={item.productID}>
                            {item.productName} × {item.quantity}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}
