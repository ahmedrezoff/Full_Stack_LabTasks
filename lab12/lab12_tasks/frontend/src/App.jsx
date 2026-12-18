import { useEffect, useRef, useState } from "react";
import { productDetails } from "./products";
import { api, errorMessage, savedCustomer } from "./api";
import Navbar from "./components/Navbar";
import Catalogue from "./components/Catalogue";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import Account from "./components/Account";

const emptyCart = { items: [], subtotal: 0, freight: 0, total: 0 };

export default function App()
{
    const [page, setPage] = useState("catalogue");
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState(emptyCart);
    const [customer, setCustomer] = useState(savedCustomer);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cartLoading, setCartLoading] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const saving = useRef(false);
    const totalQuantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    async function loadProducts(signal)
    {
        setLoading(true);
        try
        {
            const response = await api.get("/products", { signal });
            // Naam aur price backend se aate hain. Tasveer aur description purane store ki hain.
            setProducts(response.data.map(product => ({ ...productDetails[product.id], ...product })));
            setError("");
        }
        catch (failure)
        {
            if (failure.code !== "ERR_CANCELED")
            {
                setError(errorMessage(failure));
            }
        }
        finally
        {
            if (!signal?.aborted) setLoading(false);
        }
    }

    useEffect(() =>
    {
        const controller = new AbortController();
        loadProducts(controller.signal);
        return () => controller.abort();
    }, []);

    useEffect(() =>
    {
        const controller = new AbortController();
        if (customer)
        {
            setCartLoading(true);
            api.get("/cart", { signal: controller.signal }).then(response =>
            {
                setCart(response.data);
            }).catch(failure =>
            {
                if (failure.code !== "ERR_CANCELED")
                {
                    setError(errorMessage(failure));
                    if (failure.response?.status === 401)
                    {
                        sessionStorage.removeItem("storeCustomer");
                        setCustomer(null);
                        setCart(emptyCart);
                    }
                }
            }).finally(() =>
            {
                if (!controller.signal.aborted) setCartLoading(false);
            });
        }
        else
        {
            setCart(emptyCart);
            setCartLoading(false);
        }
        return () => controller.abort();
    }, [customer]);

    async function saveCart(sendRequest)
    {
        if (!customer)
        {
            setError("Sign in to save items in your cart.");
            setPage("account");
            return false;
        }
        if (saving.current || cartLoading) return false;
        saving.current = true;
        setPending(true);
        setError("");
        try
        {
            const response = await sendRequest();
            setCart(response.data);
            setOrder(null);
            return true;
        }
        catch (failure)
        {
            setError(errorMessage(failure));
            return false;
        }
        finally
        {
            saving.current = false;
            setPending(false);
        }
    }

    function addToCart(product, quantity = 1)
    {
        return saveCart(() => api.post("/cart/items", { productId: product.id, quantity }));
    }

    function changeQuantity(id, change)
    {
        const item = cart.items.find(item => item.id === id);
        if (item.quantity + change === 0) return removeItem(id);
        return saveCart(() => api.patch("/cart/items/" + id, { quantity: item.quantity + change }));
    }

    function removeItem(id)
    {
        return saveCart(() => api.delete("/cart/items/" + id));
    }

    function viewProduct(product)
    {
        setSelectedProduct(product);
        setPage("product");
    }

    function signedIn(account)
    {
        sessionStorage.setItem("storeCustomer", JSON.stringify(account));
        setCustomer(account);
        setOrder(null);
        setError("");
        setPage("catalogue");
    }

    function signOut()
    {
        sessionStorage.removeItem("storeCustomer");
        setCustomer(null);
        setOrder(null);
        setPage("catalogue");
        setError("");
    }

    async function placeOrder(recipientName, depot)
    {
        if (saving.current) return;
        saving.current = true;
        setPending(true);
        setError("");
        try
        {
            const response = await api.post("/orders", { recipientName, depot });
            setOrder(response.data);
            setCart(emptyCart);
        }
        catch (failure)
        {
            setError(errorMessage(failure));
        }
        finally
        {
            saving.current = false;
            setPending(false);
        }
    }

    const busy = pending || cartLoading;

    return (
        <>
            <Navbar page={page} totalQuantity={totalQuantity} customer={customer}
                busy={busy} onSignOut={signOut} onNavigate={setPage} />
            <main className="container-xl py-4">
                {error && <p className="alert alert-danger" role="alert">{error}</p>}
                {loading && <p role="status">Loading catalogue...</p>}
                {!loading && products.length === 0 && (
                    <button className="btn btn-vintage" onClick={() => loadProducts()}>Retry catalogue</button>
                )}
                {cartLoading && <p role="status">Loading your cart...</p>}
                {page === "catalogue" && !loading && (
                    <Catalogue products={products} onAdd={addToCart} onView={viewProduct} busy={busy} />
                )}
                {page === "product" && selectedProduct && (
                    <ProductDetails key={selectedProduct.id} product={selectedProduct}
                        onAdd={addToCart} onNavigate={setPage} busy={busy} />
                )}
                {page === "account" && <Account onSignedIn={signedIn} />}
                {page === "cart" && !cartLoading && (
                    <Cart items={cart.items} totals={cart} onChange={changeQuantity}
                        onRemove={removeItem} onNavigate={setPage} busy={busy} />
                )}
                {page === "checkout" && (
                    <Checkout items={cart.items} totals={cart} order={order}
                        onPlaceOrder={placeOrder} onNavigate={setPage} busy={busy} />
                )}
            </main>
            <footer className="footer-vintage py-4 mt-4 text-center">
                <small>&copy; 1899 Wheeler, Rawson &amp; Co. General Merchandise</small>
            </footer>
        </>
    );
}
