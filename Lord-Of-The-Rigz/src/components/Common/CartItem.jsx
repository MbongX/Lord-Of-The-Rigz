import { useCartManager } from "../../context/useCartManager";

export default function CartItem({ item, disabled }) {
    const {
        updateItemQuantity,
        removeItem
    } = useCartManager();

    return (
        <div className="cart-item">
            <div className="item-info">
                <h4>{item.productName}</h4>
                <p>R{item.unitPrice}</p>
            </div>

            <div className="item-qty">
                <button
                    disabled={disabled || item.quantity === 1}
                    onClick={() =>
                        updateItemQuantity(item.cartItemId, item.quantity - 1)
                    }
                >
                    −
                </button>

                <span>{item.quantity}</span>

                <button
                    disabled={disabled}
                    onClick={() =>
                        updateItemQuantity(item.cartItemId, item.quantity + 1)
                    }
                >
                    +
                </button>
            </div>

            <div className="item-actions">
        <span>
          R{item.unitPrice * item.quantity}
        </span>

                <button
                    disabled={disabled}
                    onClick={() => removeItem(item.cartItemId)}
                >
                    🗑️
                </button>
            </div>
        </div>
    );
}
