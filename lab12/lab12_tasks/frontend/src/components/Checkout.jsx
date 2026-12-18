import { useState } from "react";
import { money } from "../products";
import CartTotals from "./CartTotals";

export default function Checkout({ items, totals, order, onPlaceOrder, onNavigate, busy })
{
    const [recipientName, setRecipientName] = useState("");
    const [depot, setDepot] = useState("Valentine Central Rail Depot");
    const [error, setError] = useState("");

    function handleSubmit(event)
    {
        event.preventDefault();
        if (!recipientName.trim())
        {
            setError("Enter the recipient name.");
            return;
        }
        onPlaceOrder(recipientName.trim(), depot);
    }

    if (order)
    {
        return (
            <section className="card-vintage p-4">
                <h1>Order placed</h1>
                <p>Order number {order.id}</p>
                <p>Thank you, {order.recipientName}.</p>
                <p>Delivery depot — {order.depot}</p>
                <p>Total — {money(order.total)}</p>
                <button className="btn btn-vintage" onClick={() => onNavigate("catalogue")}>Back to catalogue</button>
            </section>
        );
    }

    if (items.length === 0)
    {
        return (
            <section className="card-vintage p-4">
                <h1>Your cart is empty</h1>
                <button className="btn btn-vintage" onClick={() => onNavigate("catalogue")}>Browse catalogue</button>
            </section>
        );
    }

    return (
        <>
            <h1 className="mb-4">Checkout</h1>
            <div className="row g-4">
                <section className="col-lg-6">
                    <div className="card-vintage p-4">
                        <h2 className="h4 mb-3">Order summary</h2>
                        {items.map(item => (
                            <p key={item.id} className="d-flex justify-content-between gap-3">
                                <span>{item.name} × {item.quantity}</span>
                                <strong>{money(item.price * item.quantity)}</strong>
                            </p>
                        ))}
                        <CartTotals totals={totals} />
                    </div>
                </section>
                <section className="col-lg-6">
                    <form className="card-vintage p-4" onSubmit={handleSubmit}>
                        <fieldset disabled={busy}>
                        <h2 className="h4 mb-3">Delivery details</h2>
                        <label className="form-label" htmlFor="recipientName">Recipient name</label>
                        <input className="form-control mb-3" id="recipientName" value={recipientName} required
                            onChange={event => setRecipientName(event.target.value)} />
                        <label className="form-label" htmlFor="depot">Delivery depot</label>
                        <select className="form-select mb-4" id="depot" value={depot} onChange={event => setDepot(event.target.value)}>
                            <option>Valentine Central Rail Depot</option>
                            <option>Saint Denis Grand Terminal</option>
                            <option>Rhodes Freight Station</option>
                            <option>Blackwater Docks Post Office</option>
                        </select>
                        {error && <p role="alert">{error}</p>}
                        <button className="btn btn-vintage w-100" type="submit">Place order</button>
                        </fieldset>
                    </form>
                </section>
            </div>
        </>
    );
}
