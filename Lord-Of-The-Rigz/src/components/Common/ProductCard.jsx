import "../../styles/cyberpunk.css"

export default function ProductCard({ product }) {
    return (
        <div className="product-card">
            <div className="card-header">
                <div className="card-image">{product.icon}</div>
                <div className="card-category">{product.category}</div>
            </div>

            <div className="card-body">
                <h3 className="card-title">{product.name}</h3>
                <p className="card-spec">{product.spec}</p>

                <div className="card-stats">
                    {product.stats.map((stat, idx) => (
                        <div key={idx} className="stat">
                            <span className="stat-label">{stat.label}</span>
                            <span className="stat-value">{stat.value}</span>
                        </div>
                    ))}
                </div>

                <div className="card-price">
                    <span className="price-value">${product.price}</span>
                    <span className="price-label">IN STOCK</span>
                </div>
            </div>

            <button className="card-btn">ADD TO CART</button>
        </div>
    )
}
