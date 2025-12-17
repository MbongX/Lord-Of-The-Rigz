import { useCartContext } from '../../context/CartContext';
import './ProductCard.css';

/* dummy implementation for testing prodImage
function ProductCard() {
  return(
      <>
          <div className="productCard">
              <img src = "https://pub-d4c00969756e49908aa50c726f2314f8.r2.dev/products/8e4fdec7-8683-44de-b2ba-dcbde4b56e78_EATX-Gaming-Tower-Image-that-is-clear%2C-Front-View-and-Vantage-Point-view.-it-should-be-realistic%20(2).png" alt="product image" className="ProductCardImage"></img>
              <h2 className="ProductName">Product Name</h2>
              <p className="ProductDesciption">Product Description</p>
          </div>
      </>
    );
}
*/

const ProductCard = ({ product }) => {
  const { addToCart } = useCartContext(); // pending implementation
  const {
    ProductID,
    ProductName,
    ProductDesciption,
    Price,
    ProductImage,
    ProdcutCategory,
    Quantity
  } = product;

  const formattedPrice = Price != null
  ? Price.toLocaleString('en-ZA', {
    style: 'currency'
  })
  : 'N/A';

  const handleAddToCart = () => {
    addToCart({
        ProductID,
        ProductName,
        ProductImage,
        ProductDesciption,
        Price,
        Quantity: 1
    });
  };

  //return
  return (
    <div className = "product-card shadow-sm border">
      <div className = "product-card-image-wrapper">
        {ProductImage ? (
          <img src = {ProductImage} alt = {ProductName} className = "product-card-image" />
        ) : (
          <div className = "product-card-image-placeholder flex-center text-muted">
            No Image
          </div>  
        )}
      </div>

      <div className = "product-card-body">
        <h3 className = "product-card-title">{ProductName}</h3>

        {ProdcutCategory && (
            <p className = "product-card-category text-sm text-muted">
                {ProdcutCategory}
            </p>
        )}
        {ProductDesciption && (
            <p className = "product-card-description text-sm">
                {ProductDesciption.length > 100
                  ?  `${ProductDesciption.slice(0, 100)}...`
                  :  ProductDesciption}
            </p>
        )}

        <div className = "product-card-footer">
          <span className = "product-card-price">
            {formattedPrice}
          </span>
          <button className = "btn btn-primary btn-sm" onClick = {handleAddToCart}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;