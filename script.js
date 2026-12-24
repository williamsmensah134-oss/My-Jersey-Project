// ============================================
// PATHY JERSEY HUB
// COMPLETE WEBSITE JAVASCRIPT
// ============================================


// 1. GLOBAL VARIABLES

let cart = [];
let allProducts = [];
let selectedCategory = "All";


// 2. HELPER FUNCTIONS

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

function formatPrice(price) {
    return "GH₵ " + Number(price).toFixed(2);
}


// 3. LOGIN AND LOGOUT BUTTONS

function updateLoginButton(session) {

    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    if (loginBtn) {

        if (session) {
            loginBtn.textContent = "✓ Logged In";
            loginBtn.removeAttribute("href");
            loginBtn.style.cursor = "default";
        } else {
            loginBtn.textContent = "Login";
            loginBtn.href = "login.html";
            loginBtn.style.cursor = "pointer";
        }
    }

    if (logoutBtn) {
        logoutBtn.style.display = session ? "inline-block" : "none";
    }
}


// 4. CHECK LOGIN STATUS

async function checkLoginStatus() {

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        updateLoginButton(data.session);

    } catch (error) {

        console.error("Login status error:", error);

        updateLoginButton(null);
    }
}


// 5. AUTHENTICATION

function setupAuthentication() {

    checkLoginStatus();

    supabaseClient.auth.onAuthStateChange(
        function (event, session) {

            updateLoginButton(session);

            // Clear cart when customer logs out.
            if (event === "SIGNED_OUT") {

                cart = [];

                updateCart();

                const checkoutForm =
                    document.getElementById("checkout-form");

                if (checkoutForm) {
                    checkoutForm.style.display = "none";
                }
            }
        }
    );
}


// 6. LOGOUT FUNCTIONALITY

function setupLogout() {

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", async function (event) {

        event.preventDefault();

        const confirmLogout = confirm(
            "Are you sure you want to log out?"
        );

        if (!confirmLogout) return;

        logoutBtn.textContent = "Logging out...";
        logoutBtn.style.pointerEvents = "none";

        try {

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) throw error;

            // Update buttons immediately.
            updateLoginButton(null);

            // Clear shopping cart.
            cart = [];

            updateCart();

            // Hide checkout form.
            const checkoutForm =
                document.getElementById("checkout-form");

            if (checkoutForm) {
                checkoutForm.style.display = "none";
            }

            alert("You have successfully logged out!");

        } catch (error) {

            console.error("Logout error:", error);

            alert("Unable to log out. Please try again.");

            logoutBtn.textContent = "Logout";

        } finally {

            logoutBtn.style.pointerEvents = "auto";
        }

    });
}


// 7. LOAD PRODUCTS FROM SUPABASE

async function loadProducts() {

    const container =
        document.getElementById("products-container");

    if (!container) {
        console.error("Products container not found.");
        return;
    }

    container.innerHTML = "<p>Loading jerseys...</p>";

    try {

        const { data: products, error } =
            await supabaseClient
                .from("products")
                .select("*")
                .eq("is_active", true)
                .order("created_at", { ascending: false });

        if (error) throw error;

        allProducts = products || [];

        if (allProducts.length === 0) {
            container.innerHTML =
                "<p>No jerseys available at the moment.</p>";
            return;
        }

        displayProducts();

    } catch (error) {

        console.error("Product loading error:", error);

        container.innerHTML =
            "<p>Unable to load jerseys. Please refresh and try again.</p>";
    }
}


// 8. DISPLAY PRODUCTS

function displayProducts() {

    const container =
        document.getElementById("products-container");

    if (!container) return;

    const products = selectedCategory === "All"
        ? allProducts
        : allProducts.filter(function (product) {
            return String(product.category || "").toLowerCase() ===
                selectedCategory.toLowerCase();
        });

    if (products.length === 0) {
        container.innerHTML =
            "<p>No jerseys found in this category.</p>";
        return;
    }

    container.innerHTML = products.map(function (product) {

        const name = escapeHTML(product.name);
        const description = escapeHTML(product.description || "");
        const teamName = escapeHTML(product.team_name || "");
        const imageURL = escapeHTML(product.image_url || "");

        const originalIndex = allProducts.indexOf(product);

        return `
            <div class="product-card">

                <img
                    src="${imageURL}"
                    alt="${name}"
                    onerror="this.onerror=null; this.src='https://placehold.co/400x400?text=Jersey';"
                >

                <h3>${name}</h3>

                <p>${description}</p>

                <h3>${formatPrice(product.price)}</h3>

                <label>Choose Size</label>

                <select class="product-size">
                    <option value="S">Small (S)</option>
                    <option value="M">Medium (M)</option>
                    <option value="L">Large (L)</option>
                    <option value="XL">Extra Large (XL)</option>
                    <option value="XXL">XXL</option>
                </select>

                <label>Custom Name</label>

                <input
                    type="text"
                    class="custom-name"
                    placeholder="Enter name (optional)"
                >

                <label>Custom Number</label>

                <input
                    type="text"
                    class="custom-number"
                    placeholder="Enter number (optional)"
                >

                <label>Team Name</label>

                <input
                    type="text"
                    class="team-name"
                    placeholder="Enter team name"
                    value="${teamName}"
                >

                <label>Quantity</label>

                <input
                    type="number"
                    class="product-quantity"
                    value="1"
                    min="1"
                    max="20"
                >

                <button
                    type="button"
                    class="add-to-cart-btn"
                    data-index="${originalIndex}"
                >
                    Add to Cart
                </button>

            </div>
        `;

    }).join("");

    container.querySelectorAll(".add-to-cart-btn")
        .forEach(function (button) {

            button.addEventListener("click", function () {
                addToCart(button);
            });

        });
}


// 9. PRODUCT CATEGORIES

function setupCategories() {

    const categoryButtons =
        document.querySelectorAll("[data-category]");

    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            selectedCategory =
                button.getAttribute("data-category");

            categoryButtons.forEach(function (categoryButton) {
                categoryButton.classList.remove("active");
            });

            button.classList.add("active");

            displayProducts();

        });

    });
}


// 10. ADD PRODUCTS TO CART

async function addToCart(button) {

    try {

        const { data: { session }, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (!session) {
            alert("Please log in before ordering.");
            window.location.href = "login.html";
            return;
        }

        const index = Number(button.dataset.index);
        const product = allProducts[index];

        if (!product) {
            alert("Product not found.");
            return;
        }

        const card = button.closest(".product-card");

        const size =
            card.querySelector(".product-size").value;

        const customName =
            card.querySelector(".custom-name").value.trim();

        const customNumber =
            card.querySelector(".custom-number").value.trim();

        const teamName =
            card.querySelector(".team-name").value.trim();

        const quantity =
            Number(card.querySelector(".product-quantity").value);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
            alert("Please enter a valid quantity.");
            return;
        }

        const price = Number(product.price);

        if (!Number.isFinite(price) || price <= 0) {
            alert("This product has an invalid price.");
            return;
        }

        cart.push({
            name: product.name,
            price: price,
            size: size,
            customName: customName,
            customNumber: customNumber,
            quantity: quantity,
            teamName: teamName
        });

        updateCart();

        alert("Jersey added to cart successfully!");

    } catch (error) {

        console.error("Add to cart error:", error);

        alert("Unable to add jersey to cart. Please try again.");
    }
}


// 11. UPDATE SHOPPING CART

function updateCart() {

    const cartItems =
        document.getElementById("cart-items");

    const cartTotal =
        document.getElementById("cart-total");

    if (!cartItems || !cartTotal) return;

    if (cart.length === 0) {

        cartItems.innerHTML = "<p>Your cart is empty.</p>";

        cartTotal.textContent = "0.00";

        return;
    }

    let total = 0;

    cartItems.innerHTML = cart.map(function (item, index) {

        const subtotal =
            Number(item.price) * Number(item.quantity);

        total += subtotal;

        return `
            <div class="cart-item">

                <h4>${escapeHTML(item.name)}</h4>

                <p>Team: ${escapeHTML(item.teamName)}</p>

                <p>Size: ${escapeHTML(item.size)}</p>

                <p>Name: ${escapeHTML(item.customName || "None")}</p>

                <p>Number: ${escapeHTML(item.customNumber || "None")}</p>

                <p>Quantity: ${item.quantity}</p>

                <p>Subtotal: ${formatPrice(subtotal)}</p>

                <button
                    type="button"
                    onclick="removeFromCart(${index})"
                >
                    Remove
                </button>

            </div>
        `;

    }).join("");

    cartTotal.textContent = total.toFixed(2);
}


// 12. REMOVE PRODUCT FROM CART

function removeFromCart(index) {

    if (!Number.isInteger(index) || index < 0 || index >= cart.length) {
        return;
    }

    cart.splice(index, 1);

    updateCart();
}


// 13. READ EDGE FUNCTION ERROR DETAILS

async function getPaymentErrorMessage(error) {

    console.error("Paystack initialization error:", error);

    try {

        if (
            error &&
            error.context &&
            typeof error.context.clone === "function"
        ) {

            const response = error.context.clone();

            const errorData = await response.json();

            return (
                errorData.error ||
                errorData.message ||
                JSON.stringify(errorData)
            );
        }

    } catch (readError) {

        console.error("Could not read Edge Function error:", readError);

    }

    return error.message || "Please try again.";
}


// 14. CHECKOUT WITH PAYSTACK

function setupCheckout() {

    const checkoutButton =
        document.getElementById("checkout-btn");

    const checkoutForm =
        document.getElementById("checkout-form");

    const customerOrderForm =
        document.getElementById("customer-order-form");

    const submitButton =
        document.getElementById("place-order-btn");

    const message =
        document.getElementById("checkout-message");

    if (
        !checkoutButton ||
        !checkoutForm ||
        !customerOrderForm ||
        !submitButton ||
        !message
    ) {
        console.error("Checkout elements are missing.");
        return;
    }


    // OPEN CHECKOUT FORM

    checkoutButton.addEventListener("click", async function () {

        if (cart.length === 0) {
            alert("Your shopping cart is empty!");
            return;
        }

        try {

            const { data: { session }, error } =
                await supabaseClient.auth.getSession();

            if (error) throw error;

            if (!session) {
                alert("Please log in before checkout.");
                window.location.href = "login.html";
                return;
            }

            checkoutForm.style.display = "block";

            checkoutForm.scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {

            console.error("Checkout error:", error);

            alert("Unable to open checkout. Please try again.");
        }
    });


    // SUBMIT CUSTOMER ORDER

    customerOrderForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (cart.length === 0) {
            message.textContent = "Your shopping cart is empty!";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Processing...";

        try {

            message.textContent = "Checking your login...";

            const { data: { session }, error: authError } =
                await supabaseClient.auth.getSession();

            if (authError) throw authError;

            if (!session) {

                message.textContent = "Please log in first.";

                window.location.href = "login.html";

                return;
            }


            // CUSTOMER DETAILS

            const customerName =
                document.getElementById("customer-name").value.trim();

            const phone =
                document.getElementById("customer-phone").value.trim();

            const email =
                document.getElementById("customer-email").value.trim()
                || session.user.email;

            const address =
                document.getElementById("delivery-address").value.trim();

            if (!customerName || !phone || !email || !address) {
                throw new Error("Please complete all customer details.");
            }


            // ORDER TOTAL

            const total = cart.reduce(function (sum, item) {

                const price = Number(item.price);
                const quantity = Number(item.quantity);

                if (
                    !Number.isFinite(price) ||
                    !Number.isInteger(quantity) ||
                    price <= 0 ||
                    quantity < 1
                ) {
                    throw new Error("Invalid product information in cart.");
                }

                return sum + price * quantity;

            }, 0);

            if (!Number.isFinite(total) || total <= 0) {
                throw new Error("Invalid order total.");
            }


            // SAVE ORDER IN SUPABASE

            message.textContent = "Creating your order...";

            const { data: order, error: orderError } =
                await supabaseClient
                    .from("orders")
                    .insert([{
                        user_id: session.user.id,
                        customer_name: customerName,
                        phone: phone,
                        email: email,
                        delivery_address: address,
                        items: cart,
                        total: total,
                        status: "pending"
                    }])
                    .select("id")
                    .single();

            if (orderError) throw orderError;

            if (!order || !order.id) {
                throw new Error("Order could not be created.");
            }


            // INITIALIZE PAYSTACK

            message.textContent = "Connecting to Paystack...";

            const { data: payment, error: paymentError } =
                await supabaseClient.functions.invoke(
                    "initialize-payment",
                    {
                        body: {
                            order_id: order.id
                        }
                    }
                );


            if (paymentError) {

                const actualError =
                    await getPaymentErrorMessage(paymentError);

                throw new Error(actualError);
            }

            if (!payment || !payment.authorization_url) {

                throw new Error(
                    payment?.error ||
                    payment?.message ||
                    "Paystack did not return a payment link."
                );
            }


            // REDIRECT TO PAYSTACK

            message.textContent = "Redirecting to Paystack...";

            window.location.assign(payment.authorization_url);

        } catch (error) {

            console.error("Payment error:", error);

            message.textContent =
                "Payment error: " +
                (error.message || "Please try again.");

            submitButton.disabled = false;
            submitButton.textContent = "Place Order";
        }

    });
}


// 15. START WEBSITE FUNCTIONS

document.addEventListener("DOMContentLoaded", function () {

    console.log("Pathy Jersey Hub started.");

    updateCart();

    setupAuthentication();

    setupLogout();

    setupCheckout();

    setupCategories();

    loadProducts();

});
