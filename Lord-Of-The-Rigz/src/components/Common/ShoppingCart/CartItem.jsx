import { useShoppingCartContext } from '../../../context/ShoppingCartContext.jsx'
import toast from "react-hot-toast";
import { PrimeIcons } from "primereact/api";

export default function CartItem({ item, disabled = false }) {
    const {
        updateItemQuantity,
        removeItem,
        pendingOperations
    } = useShoppingCartContext()

    const itemSubtotal = (item.price || 0) * (item.quantity || 1)

    const handleIncrement = async () => {
        if (disabled || pendingOperations > 0) return
        await updateItemQuantity(item.shoppingCartItemId || item.ShoppingCartItemID, (item.quantity || 1) + 1)
    }

    const handleDecrement = async () => {
        if (disabled || pendingOperations > 0) return
        const newQuantity = Math.max(1, (item.quantity || 1) - 1)
        await updateItemQuantity(item.shoppingCartItemId || item.ShoppingCartItemID, newQuantity)
    }

    const handleRemove = async () => {
        if (disabled || pendingOperations > 0) return
        if (window.confirm(`Remove ${item.productName} from cart?`)) {
            await removeItem(item.shoppingCartItemId || item.ShoppingCartItemID)
            toast.success('Item removed!')
        }
    }

    return (
        <div className="cart-item" style={{ opacity: disabled ? 0.6 : 1 }}>
            <div className="cart-item-content">
                {/* Product Image */}
                {item.productImage && (
                    <div className="item-image">
                        <img
                            src={item.productImage}
                            alt={item.productName}
                            title={item.productName}
                        />
                    </div>
                )}

                {/* Product Info */}
                <div className="item-details">
                    <h4 className="cart-item-name">{item.productName}</h4>

                    {item.category && (
                        <p className="item-category">{item.category}</p>
                    )}

                    <div className="item-price">
                        R{(item.price || 0).toLocaleString()} each
                    </div>

                    <div className="item-quantity">
                        <button
                            className="qty-btn"
                            onClick={handleDecrement}
                            disabled={disabled || (item.quantity || 1) === 1}
                            title="Decrease quantity"
                        >
                            −
                        </button>
                        <span className="qty-display">{item.quantity || 1}</span>
                        <button
                            className="qty-btn"
                            onClick={handleIncrement}
                            disabled={disabled}
                            title="Increase quantity"
                        >
                            +
                        </button>
                    </div>
                </div>

                {/* Subtotal and Remove */}
                <div className="item-actions">
                    <div className="item-subtotal">
                        <div className="subtotal-label">Subtotal:</div>
                        <div className="subtotal-value">
                            R{itemSubtotal.toLocaleString()}
                        </div>
                    </div>

                    <button
                        className="btn-remove"
                        onClick={handleRemove}
                        disabled={disabled}
                        title="Remove from cart"
                        aria-label={`Remove ${item.productName} from cart`}
                    >
                        <i className="pi pi-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    )
}