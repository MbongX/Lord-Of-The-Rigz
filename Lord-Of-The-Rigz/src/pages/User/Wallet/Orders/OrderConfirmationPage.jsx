import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import "./OrderConfirmationPage.css";

export default function OrderConfirmationPage() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    return (
        <div className="order-confirmation-page">
            <div className="order-confirmation-card">
                <CheckCircle className="success-icon" />

                <h1 className="confirmation-title">
                    Order Placed Successfully
                </h1>

                <p className="confirmation-message">
                    Thank you for your purchase.
                </p>

                <div className="order-details">
                    <span className="order-label">Order Number</span>
                    <span className="order-id">#{orderId}</span>
                </div>

                <div className="confirmation-actions">
                    <button
                        className="btn btn-primary"
                        onClick={() => navigate("/orders")}
                    >
                        View My Orders
                    </button>

                    <button
                        className="btn btn-secondary"
                        onClick={() => navigate("/store")}
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        </div>
    );
}

