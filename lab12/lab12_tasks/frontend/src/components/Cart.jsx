import { money } from "../products";
import CartTotals from "./CartTotals";

export default function Cart({ items, totals, onChange, onRemove, onNavigate, busy })
{
    return (
        <>
            <h1 className="mb-4">Your cart</h1>
            {items.length === 0 ? (
                <div className="card-vintage p-4">
                    <p>Your cart is empty.</p>
                    <button className="btn btn-vintage" onClick={() => onNavigate("catalogue")}>Browse catalogue</button>
                </div>
            ) : (
                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="card-vintage">
                            {items.map(item => (
                                <article key={item.id} className="cart-row p-3 rule">
                                    <div>
                                        <h2 className="h5">{item.name}</h2>
                                        <p className="small mb-2">Unit price {money(item.price)}</p>
                                        <button className="btn btn-link text-danger p-0" disabled={busy} onClick={() => onRemove(item.id)}
                                            aria-label={"Remove " + item.name}>Remove</button>
                                    </div>
                                    <div className="qty-stepper">
                                        <button disabled={busy} onClick={() => onChange(item.id, -1)} aria-label={"Decrease " + item.name}>−</button>
                                        <input readOnly value={item.quantity} aria-label={item.name + " quantity"} />
                                        <button onClick={() => onChange(item.id, 1)} disabled={busy || item.quantity === 999}
                                            aria-label={"Increase " + item.name}>+</button>
                                    </div>
                                    <strong>{money(item.price * item.quantity)}</strong>
                                </article>
                            ))}
                        </div>
                    </div>
                    <aside className="col-lg-4">
                        <div className="card-vintage p-4">
                            <CartTotals totals={totals} />
                            <button className="btn btn-vintage w-100 mt-4" disabled={busy} onClick={() => onNavigate("checkout")}>Checkout</button>
                            <button className="btn btn-vintage-outline w-100 mt-2" onClick={() => onNavigate("catalogue")}>Continue shopping</button>
                        </div>
                    </aside>
                </div>
            )}
        </>
    );
}
