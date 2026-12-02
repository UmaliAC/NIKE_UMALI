const savedUser = JSON.parse(localStorage.getItem("nikeUser") || "null");

if (!savedUser || !savedUser.email) {
    window.location.href = "login.html";
}

// Match the key used by script.js and cart.html ("nikeCart")
const cartStorageKey = "nikeCart";
let cart = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");

const checkoutItems = document.getElementById("checkoutItems");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const shippingFee = document.getElementById("shippingFee");
const checkoutTotal = document.getElementById("checkoutTotal");

const SHIPPING_FEE = 150;

function renderCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        window.location.href = "cart.html";
        return;
    }

    let subtotal = 0;
    checkoutItems.innerHTML = "";

    cart.forEach(item => {
        const qty = item.quantity || 1;
        const itemTotal = item.price * qty;
        subtotal += itemTotal;

        const sizeText = item.size ? ` (${item.size})` : "";
        const product = document.createElement("p");
        product.textContent = `${item.name}${sizeText} x ${qty} - ₱${itemTotal.toLocaleString("en-PH")}`;

        checkoutItems.appendChild(product);
    });

    const total = subtotal + SHIPPING_FEE;

    checkoutSubtotal.textContent = "₱" + subtotal.toLocaleString("en-PH");
    shippingFee.textContent = "₱" + SHIPPING_FEE.toLocaleString("en-PH");
    checkoutTotal.textContent = "₱" + total.toLocaleString("en-PH");
}

if (savedUser && savedUser.email) {
    document.getElementById("email").value = savedUser.email;
}

document.getElementById("checkoutForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const submitBtn = this.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "PLACING ORDER...";
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);

    const order = {
        orderNumber: "NIKE-" + Date.now(),
        customer: {
            fullName: document.getElementById("fullName").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            email: document.getElementById("email").value.trim()
        },
        address: {
            street: document.getElementById("street").value.trim(),
            barangay: document.getElementById("barangay").value.trim(),
            city: document.getElementById("city").value.trim(),
            province: document.getElementById("province").value.trim(),
            zip: document.getElementById("zip").value.trim()
        },
        paymentMethod: "Cash on Delivery",
        items: cart,
        subtotal: subtotal,
        shippingFee: SHIPPING_FEE,
        total: subtotal + SHIPPING_FEE,
        orderDate: new Date().toISOString()
    };

    try {
        const response = await fetch("http://localhost:3000/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const orders = JSON.parse(localStorage.getItem("nikeOrders") || "[]");
            orders.push(order);

            localStorage.setItem("nikeOrders", JSON.stringify(orders));
            localStorage.setItem(cartStorageKey, "[]");

            window.location.href = "order-confirmation.html";
        } else {
            alert("Failed to place order: " + (data.error || "Please try again."));
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "PLACE ORDER";
            }
        }
    } catch (error) {
        console.error("Order submission error:", error);
        alert("Unable to connect to the server. Make sure your backend is running.");
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "PLACE ORDER";
        }
    }
});

renderCheckout();