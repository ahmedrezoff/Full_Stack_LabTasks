export default function Navbar({ page, totalQuantity, customer, busy, onSignOut, onNavigate })
{
    return (
        <nav className="navbar navbar-vintage fixed-top py-2" aria-label="Main navigation">
            <div className="container-xl store-navigation">
                <button className="navbar-brand border-0 bg-transparent text-start" onClick={() => onNavigate("catalogue")}>
                    Wheeler, Rawson &amp; Co.
                    <small>General Merchandise — Est. 1899</small>
                </button>
                <div className="store-actions d-flex flex-wrap align-items-center gap-3">
                    <button className={"nav-link " + (page === "catalogue" ? "active" : "")}
                        onClick={() => onNavigate("catalogue")}>Catalogue</button>
                    {customer ? (
                        <>
                            <span className="small d-none d-md-inline">{customer.name}</span>
                            <button className="nav-link" disabled={busy} onClick={onSignOut}>Sign out</button>
                        </>
                    ) : (
                        <button className="nav-link" onClick={() => onNavigate("account")}>Account</button>
                    )}
                    <button className="btn btn-vintage-outline" onClick={() => onNavigate("cart")}>
                        Cart <span className="badge bg-danger ms-1" aria-live="polite">{totalQuantity}</span>
                    </button>
                </div>
            </div>
        </nav>
    );
}
