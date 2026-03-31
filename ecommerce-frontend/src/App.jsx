import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [isCheckout, setIsCheckout] = useState(false);

  // 🔥 LOAD CART FROM LOCALSTORAGE
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  // 🔥 SAVE CART
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // 🔥 FETCH PRODUCTS
  useEffect(() => {
    const delay = setTimeout(() => {
      axios
        .get(`https://localhost:7250/api/Product?search=${search}`)
        .then(res => {
          const fixed = res.data.map(p => ({
            id: p.id || p.Id,
            name: p.name || p.Name,
            description: p.description || p.Description,
            price: Number(p.price || p.Price) || 0,
            image:
              p.imageUrl ||
              p.ImageUrl ||
              "https://via.placeholder.com/300"
          }));
          setProducts(fixed);
        })
        .catch(err => console.log(err));
    }, 400);

    return () => clearTimeout(delay);
  }, [search]);

  // 🛒 ADD TO CART
  const addToCart = (product) => {
    setCart(prev => {
      const exist = prev.find(p => p.id === product.id);

      if (exist) {
        return prev.map(p =>
          p.id === product.id
            ? { ...p, quantity: p.quantity + 1 }
            : p
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const increaseQty = (id) => {
    setCart(prev =>
      prev.map(p =>
        p.id === id ? { ...p, quantity: p.quantity + 1 } : p
      )
    );
  };

  const decreaseQty = (id) => {
    setCart(prev =>
      prev
        .map(p =>
          p.id === id ? { ...p, quantity: p.quantity - 1 } : p
        )
        .filter(p => p.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(p => p.id !== id));
  };

  // 💰 TOTAL
  const total = cart.reduce((sum, item) => {
    return sum + (Number(item.price) || 0) * item.quantity;
  }, 0);

  // 🔥 CONFIRM ORDER (API CALL)
  const confirmOrder = async () => {
    try {
      console.log("Sending cart:", cart);

      await axios.post("https://localhost:7250/api/Order", {
        userId: "11111111-1111-1111-1111-111111111111",
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });

      alert("Order placed successfully!");

      setCart([]);
      localStorage.removeItem("cart");
      setIsCheckout(false);

    } catch (err) {
      console.log(err);
      alert("Order failed!");
    }
  };

  // 🧾 CHECKOUT SCREEN
  if (isCheckout) {
    return (
      <div className="container py-4">
        <h2 className="mb-4">🧾 Order Summary</h2>

        {cart.map(item => (
          <div key={item.id} className="card p-3 mb-2">
            <strong>{item.name}</strong>
            <div>Qty: {item.quantity}</div>
            <div>Price: Rs {item.price}</div>
          </div>
        ))}

        <h4 className="mt-3 text-success">Total: Rs {total}</h4>

        <button
          className="btn btn-success mt-3"
          onClick={confirmOrder}
        >
          Confirm Order
        </button>

        <button
          className="btn btn-secondary mt-3 ms-2"
          onClick={() => setIsCheckout(false)}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="container py-4">

      {/* NAVBAR */}
      <nav className="d-flex justify-content-between align-items-center mb-4 p-3 bg-white shadow rounded-4">
        <h4 className="fw-bold m-0">🛒 MyEcommerce Store</h4>

        <span className="badge bg-dark fs-6">
          🛍 {cart.length}
        </span>
      </nav>

      {/* SEARCH */}
      <input
        type="text"
        className="form-control mb-4 shadow-sm"
        placeholder="🔍 Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="row">

        {/* PRODUCTS */}
        <div className="col-md-8">
          <h4 className="mb-3">Products</h4>

          <div className="row">
            {products.length === 0 ? (
              <p className="text-muted">No products found</p>
            ) : (
              products.map(product => (
                <div className="col-md-6 mb-4" key={product.id}>
                  <div className="card shadow-sm border-0 rounded-4 h-100">

                    <img
                      src={product.image}
                      alt={product.name}
                      className="card-img-top"
                      style={{ height: "180px", objectFit: "cover" }}
                    />

                    <div className="card-body">
                      <h5>{product.name}</h5>
                      <p className="text-muted small">{product.description}</p>
                      <h6 className="text-primary fw-bold">
                        Rs {product.price}
                      </h6>

                      <button
                        className="btn btn-dark w-100"
                        onClick={() => addToCart(product)}
                      >
                        Add to Cart
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CART */}
        <div className="col-md-4">
          <h4 className="mb-3">Cart</h4>

          <div className="card shadow-sm p-3 rounded-4">

            {cart.length === 0 ? (
              <p className="text-muted">Cart is empty</p>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.id} className="mb-3 border-bottom pb-2">

                    <div className="d-flex justify-content-between">
                      <strong>{item.name}</strong>
                      <span>Rs {item.price}</span>
                    </div>

                    <div className="d-flex align-items-center mt-2">
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => decreaseQty(item.id)}
                      >-</button>

                      <span className="mx-2">{item.quantity}</span>

                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => increaseQty(item.id)}
                      >+</button>

                      <button
                        className="btn btn-sm btn-danger ms-auto"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>

                  </div>
                ))}

                <h5 className="mt-3">
                  Total: <span className="text-success">Rs {total}</span>
                </h5>

                <button
                  className="btn btn-success w-100 mt-2"
                  onClick={() => setIsCheckout(true)}
                >
                  Checkout
                </button>
              </>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

export default App;