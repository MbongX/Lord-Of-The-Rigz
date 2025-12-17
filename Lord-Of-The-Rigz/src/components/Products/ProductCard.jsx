import { useCartContext } from '../../context/CartContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
    const { addToCart } = useCartContext();

    const {
        productID,
        productName,
        productDescription,
        price,
        productImage,
        categoryName
    } = product;

    const formattedPrice = price != null
        ? price.toLocaleString('en-ZA', {
            style: 'currency',
            currency: 'ZAR'
        })
        : 'N/A';

    const handleAddToCart = () => {
        addToCart({
            productID,
            name: productName,
            imageUrl: productImage,
            productDescription,
            price,
            quantity: 1 // use lowercase
        });
    };

    return (
        <div className="product-card shadow-sm border">
            <div className="product-card-image-wrapper">
                {productImage ? (
                    <img
                        src={productImage}
                        alt={productName}
                        className="product-card-image"
                    />
                ) : (
                    <div className="product-card-image-placeholder flex-center text-muted">
                        No Image
                    </div>
                )}
            </div>

            <div className="product-card-body">
                <h3 className="product-card-title">{productName}</h3>

                {categoryName && (
                    <p className="product-card-category text-sm text-muted">
                        {categoryName}
                    </p>
                )}

                {productDescription && (
                    <p className="product-card-description text-sm">
                        {productDescription.length > 100
                            ? `${productDescription.slice(0, 100)}...`
                            : productDescription}
                    </p>
                )}

                <div className="product-card-footer">
          <span className="product-card-price">
            {formattedPrice}
          </span>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={handleAddToCart}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
