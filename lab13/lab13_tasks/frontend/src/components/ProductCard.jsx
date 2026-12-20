import { money } from "../products";

export default function ProductCard({ product, onAdd, onView, busy })
{
    return (
        <div className="col-sm-6 col-xl-4">
            <article className="product-card p-3 d-flex flex-column justify-content-between">
                <div>
                    <button className="product-photo w-100 p-0 border-0 bg-transparent" onClick={() => onView(product)}
                        aria-label={"View " + product.name}>
                        <div className="product-img mb-3">
                            <img src={product.image} alt={product.name} />
                        </div>
                    </button>
                    <h2 className="h5">
                        <button className="product-title" onClick={() => onView(product)}>{product.name}</button>
                    </h2>
                    <p className="small text-ink-muted">{product.description}</p>
                </div>
                <div>
                    <div className="leader-row mb-3">
                        <span>Price</span><span className="leader-dots"></span>
                        <span className="leader-price">{money(product.price)}</span>
                    </div>
                    <button className="btn btn-vintage w-100" disabled={busy} onClick={() => onAdd(product)}
                        aria-label={"Add " + product.name + " to cart"}>Add to Cart</button>
                </div>
            </article>
        </div>
    );
}
