import { useShoppingCartContext } from '../../context/ShoppingCartContext.jsx'

export default function CartItem({ item, disabled = false }) {
    const {
        updateCartItemQuantity,
        removeFromCart,
        pendingOperations
    } = useShoppingCartContext()

    const itemSubtotal = (item.price || 0) * (item.quantity || 1)

    const handleIncrement = async () => {
        if (disabled || pendingOperations > 0) return
        await updateCartItemQuantity(item.productID, (item.quantity || 1) + 1)
    }

    const handleDecrement = async () => {
        if (disabled || pendingOperations > 0) return
        const newQuantity = Math.max(1, (item.quantity || 1) - 1)
        await updateCartItemQuantity(item.productID, newQuantity)
    }

    const handleRemove = async () => {
        if (disabled || pendingOperations > 0) return
        if (window.confirm(`Remove ${item.productName} from cart?`)) {
            await removeFromCart(item.productID)
        }
    }

    return (
        <div className="cart-item" style={{ opacity: disabled ? 0.6 : 1 }}>
            <div className="cart-item-content">
                {/* Product Image */}
                {item.productImage && (
                    <div className="cart-item-image">
                        <img
                            src={item.productImage}
                            alt={item.productName}
                            title={item.productName}
                        />
                    </div>
                )}

                {/* Product Info */}
                <div className="cart-item-info">
                    <h4 className="cart-item-name">{item.productName}</h4>

                    {item.category && (
                        <p className="cart-item-category">{item.category}</p>
                    )}

                    <div className="cart-item-price">
                        R{(item.price || 0).toLocaleString()} each
                    </div>

                    <div className="cart-item-quantity">
                        <button
                            className="qty-btn qty-minus"
                            onClick={handleDecrement}
                            disabled={disabled || (item.quantity || 1) === 1}
                            title="Decrease quantity"
                        >
                            −
                        </button>
                        <span className="qty-value">{item.quantity || 1}</span>
                        <button
                            className="qty-btn qty-plus"
                            onClick={handleIncrement}
                            disabled={disabled}
                            title="Increase quantity"
                        >
                            +
                        </button>
                    </div>
                </div>

                {/* Subtotal and Remove */}
                <div className="cart-item-actions">
                    <div className="cart-item-subtotal">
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
                        🗑️
                    </button>
                </div>
            </div>
        </div>
    )
}
