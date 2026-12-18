import { useState } from "react";
import { money } from "../products";

export default function ProductDetails({ product, onAdd, onNavigate, busy })
{
    const [quantity, setQuantity] = useState("1");
    const [message, setMessage] = useState("");

    async function handleSubmit(event)
    {
        event.preventDefault();
        const amount = Number(quantity);
        if (!Number.isInteger(amount) || amount < 1 || amount > 999)
        {
            setMessage("Enter a whole quantity from 1 to 999.");
            return;
        }
        setMessage("");
        const saved = await onAdd(product, amount);
        if (saved) setMessage("Added to your cart.");
    }

    return (
        <section className="card-vintage p-4">
            <button className="btn btn-vintage-outline mb-4" onClick={() => onNavigate("catalogue")}>Back to catalogue</button>
            <div className="row g-4">
                <div className="col-md-6 product-detail-photo"><img src={product.image} alt={product.name} /></div>
                <div className="col-md-6">
                    <h1>{product.name}</h1>
                    <p>{product.description}</p>
                    <p className="fs-3">{money(product.price)}</p>
                    <form onSubmit={handleSubmit}>
                        <label className="form-label" htmlFor="productQuantity">Quantity</label>
                        <input className="form-control mb-3" disabled={busy} id="productQuantity" type="number" min="1" max="999" step="1"
                            value={quantity} required onChange={event => setQuantity(event.target.value)} />
                        <button className="btn btn-vintage" disabled={busy} type="submit">Add to Cart</button>
                    </form>
                    <p className="mt-3 mb-0" role="status">{message}</p>
                </div>
            </div>
        </section>
    );
}
