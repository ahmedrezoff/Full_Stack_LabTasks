import { useState } from "react";
import { products } from "./products";
import Navbar from "./components/Navbar";
import Catalogue from "./components/Catalogue";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";

export default function App()
{
    const [page, setPage] = useState("catalogue");
    const [cart, setCart] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(products[0]);
    const [order, setOrder] = useState(null);
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalCents = cart.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
    const freightCents = cart.length > 0 ? 1250 : 0;
    const totals = {
        subtotal: subtotalCents / 100,
        freight: freightCents / 100,
        total: (subtotalCents + freightCents) / 100
    };

    function addToCart(product, quantity = 1)
    {
        // Naya array banate hain taake React screen update kare.
        setCart(previousCart =>
        {
            const existing = previousCart.find(item => item.id === product.id);
            if (existing)
            {
                return previousCart.map(item =>
                {
                    if (item.id === product.id)
                    {
                        return { ...item, quantity: Math.min(999, item.quantity + quantity) };
                    }
                    return item;
                });
            }
            return [...previousCart, { ...product, quantity }];
        });
        setOrder(null);
    }

    function changeQuantity(id, change)
    {
        setCart(previousCart => previousCart.map(item =>
        {
            if (item.id === id)
            {
                return { ...item, quantity: Math.min(999, item.quantity + change) };
            }
            return item;
        }).filter(item => item.quantity > 0));
        setOrder(null);
    }

    function removeItem(id)
    {
        setCart(previousCart => previousCart.filter(item => item.id !== id));
        setOrder(null);
    }

    function viewProduct(product)
    {
        setSelectedProduct(product);
        setPage("product");
    }

    function placeOrder(recipientName, depot)
    {
        setOrder({ recipientName, depot, total: totals.total });
        setCart([]);
    }

    return (
        <>
            <Navbar page={page} totalQuantity={totalQuantity} onNavigate={setPage} />
            <main className="container-xl py-4">
                {page === "catalogue" && (
                    <Catalogue products={products} onAdd={addToCart} onView={viewProduct} />
                )}
                {page === "product" && (
                    <ProductDetails key={selectedProduct.id} product={selectedProduct}
                        onAdd={addToCart} onNavigate={setPage} />
                )}
                {page === "cart" && (
                    <Cart items={cart} totals={totals} onChange={changeQuantity}
                        onRemove={removeItem} onNavigate={setPage} />
                )}
                {page === "checkout" && (
                    <Checkout items={cart} totals={totals} order={order}
                        onPlaceOrder={placeOrder} onNavigate={setPage} />
                )}
            </main>
            <footer className="footer-vintage py-4 mt-4 text-center">
                <small>&copy; 1899 Wheeler, Rawson &amp; Co. General Merchandise</small>
            </footer>
        </>
    );
}
