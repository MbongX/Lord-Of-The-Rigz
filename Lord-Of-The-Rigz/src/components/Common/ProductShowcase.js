import { useState, useEffect } from 'react'
import ProductCard from './ProductCard'
import { products } from '../data/products'
import '../styles/cyberpunk.css'

export default function ProductShowcase() {
    const [current, setCurrent] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrent((prev) => (prev + 1) % 3)
        }, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <section className="showcase-section">
            <div className="showcase-container">
                <div className="showcase-header">
                    <h2 className="showcase-title">FEATURED COMPONENTS</h2>
                    <div className="showcase-line"></div>
                </div>

                <div className="showcase-cards">
                    {products.slice(0, 3).map((product, index) => (
                        <div
                            key={product.id}
                            className={`showcase-card ${index === current ? 'active' : ''}`}
                        >
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>

                <div className="showcase-indicators">
                    {products.slice(0, 3).map((_, index) => (
                        <button
                            key={index}
                            className={`indicator ${index === current ? 'active' : ''}`}
                            onClick={() => setCurrent(index)}
                            aria-label={`View product ${index + 1}`}
                        >
                            {index + 1}
                        </button>
                    ))}
                </div>
            </div>
        </section>
    )
}
