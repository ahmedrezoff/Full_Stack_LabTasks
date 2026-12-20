import { useState } from "react";
import ProductCard from "./ProductCard";

export default function Catalogue({ products, onAdd, onView, busy })
{
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [maxPrice, setMaxPrice] = useState(650);
    const visibleProducts = products.filter(product =>
        product.name.toLowerCase().includes(search.trim().toLowerCase()) &&
        (category === "All" || product.category === category) &&
        product.price <= maxPrice
    );

    return (
        <>
            <section className="card-vintage mb-4 text-center p-4 p-md-5">
                <h1 className="display-6 mb-2">The Greatest Mail Order House on Earth</h1>
                <p className="text-ink-muted mb-0">Sporting Goods &amp; General Merchandise</p>
            </section>
            <div className="row g-4">
                <aside className="col-lg-3">
                    <div className="card-vintage p-3">
                        <label className="form-label" htmlFor="search">Search catalogue</label>
                        <input className="form-control mb-4" id="search" type="search"
                            value={search} onChange={event => setSearch(event.target.value)} />
                        <label className="form-label" htmlFor="category">Category</label>
                        <select className="form-select mb-4" id="category" value={category}
                            onChange={event => setCategory(event.target.value)}>
                            <option>All</option>
                            <option>Sporting goods</option>
                            <option>Equipment</option>
                        </select>
                        <label className="form-label" htmlFor="maxPrice">Maximum price {"$" + maxPrice}</label>
                        <input className="form-range" id="maxPrice" type="range" min="50" max="650"
                            value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} />
                    </div>
                </aside>
                <section className="col-lg-9" aria-label="Products">
                    <p className="text-ink-muted" aria-live="polite">{visibleProducts.length} products</p>
                    <div className="row g-4">
                        {visibleProducts.map(product => (
                            <ProductCard key={product.id} product={product} onAdd={onAdd} onView={onView} busy={busy} />
                        ))}
                    </div>
                    {visibleProducts.length === 0 && <p>No products match your search.</p>}
                </section>
            </div>
        </>
    );
}
