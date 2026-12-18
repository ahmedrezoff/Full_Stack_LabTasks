import { money } from "../products";

export default function CartTotals({ totals })
{
    return (
        <dl className="cart-totals mb-0">
            <div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
            <div><dt>Freight</dt><dd>{money(totals.freight)}</dd></div>
            <div className="rule pt-3 mt-2 fs-5"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
        </dl>
    );
}
