import { useState, useRef } from 'react'
import ProductCard from './ProductCard'
import { products } from '../data/products'
import "../../styles/cyberpunk.css"

export default function ScrollProducts() {
    const scrollRef = useRef(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)

    const checkScroll = () => {
        if (scrollRef.current) {
            setCanScrollLeft(scrollRef.current.scrollLeft > 0)
            setCanScrollRight(
                scrollRef.current.scrollLeft <
                scrollRef.current.scrollWidth - scrollRef.current.clientWidth
            )
        }
    }

    const scroll = (direction) => {
        if (scrollRef.current) {
            const amount = 320
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -amount : amount,
                behavior: 'smooth'
            })
            setTimeout(checkScroll, 300)
        }
    }

    return (
        <section className="scroll-section">
            <div className="scroll-header">
                <h2 className="scroll-title">ALL PRODUCTS</h2>
                <div className="scroll-controls">
                    {canScrollLeft && (
                        <button
                            className="scroll-btn scroll-left"
                            onClick={() => scroll('left')}
                            aria-label="Scroll left"
                        >
                            ◀
                        </button>
                    )}
                    {canScrollRight && (
                        <button
                            className="scroll-btn scroll-right"
                            onClick={() => scroll('right')}
                            aria-label="Scroll right"
                        >
                            ▶
                        </button>
                    )}
                </div>
            </div>

            <div
                className="products-scroll"
                ref={scrollRef}
                onScroll={checkScroll}
            >
                {products.map((product) => (
                    <div key={product.id} className="product-wrapper">
                        <ProductCard product={product} />
                    </div>
                ))}
            </div>
        </section>
    )
}
