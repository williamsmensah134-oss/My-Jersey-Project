// PATHY JERSEY HUB

let cart = [];
let allProducts = [];
let selectedCategory = "All";


// 1. LOGIN STATUS MANAGEMENT

function updateLoginButton(session) {

    const loginBtn = document.getElementById("loginBtn");

    if (!loginBtn) {
        console.error("Login button not found.");
        return;
    }

    if (session) {

        // CUSTOMER IS LOGGED IN

        loginBtn.textContent = "✓ Logged In";

        loginBtn.removeAttribute("href");

        loginBtn.style.pointerEvents = "none";
        loginBtn.style.cursor = "default";
        loginBtn.style.background = "#16a34a";
        loginBtn.style.color = "white";

        loginBtn.setAttribute("aria-disabled", "true");

    } else {

        // CUSTOMER IS NOT LOGGED IN

        loginBtn.textContent = "Login";

        loginBtn.setAttribute("href", "login.html");

        loginBtn.style.pointerEvents = "auto";
        loginBtn.style.cursor = "pointer";
        loginBtn.style.background = "";
        loginBtn.style.color = "";

        loginBtn.removeAttribute("aria-disabled");
    }
}


async function checkLoginStatus() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.error("Login check error:", error);
        return;
    }

    updateLoginButton(data.session);
}


function setupAuthentication() {

    // Check existing login session

    checkLoginStatus();

    // Automatically detect login and logout

    supabaseClient.auth.onAuthStateChange(
        (event, session) => {

            updateLoginButton(session);

            console.log("Authentication status:", event);

        }
    );
}


// 2. LOAD PRODUCTS FROM SUPABASE

async function loadProducts() {

    const container =
        document.getElementById("products-container");

    container.innerHTML = "<p>Loading jerseys...</p>";

    const { data: products, error } =
        await supabaseClient
            .from("products")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: false });

    if (error) {

        console.error(error);

        container.innerHTML =
            "<p>Unable to load jerseys.</p>";

        return;
    }

    if (!products || products.length === 0) {

        allProducts = [];

        container.innerHTML =
            "<p>No jerseys available yet.</p>";

        return;
    }

    allProducts = products;

    displayProducts();
}


// 3. DISPLAY AND FILTER PRODUCTS

function displayProducts() {

    const container =
        document.getElementById("products-container");

    container.innerHTML = "";

    const filteredProducts =
        selectedCategory === "All"
            ? allProducts
            : allProducts.filter(product =>
                product.category === selectedCategory
            );

    if (filteredProducts.length === 0) {

        container.innerHTML =
            "<p>No jerseys found in this category.</p>";

        return;
    }

    filteredProducts.forEach(product => {

        const card = document.createElement("div");

        card.className = "product";

        card.dataset.name = product.name;
        card.dataset.price = product.price;

        const image = document.createElement("img");

        image.src = product.image_url || "club.jpeg";
        image.alt = product.name;

        const heading = document.createElement("h3");

        heading.textContent = product.name;

        const category = document.createElement("p");

        category.className = "product-category";

        category.textContent =
            product.category || "Jersey";

        const price = document.createElement("p");

        price.textContent =
            `GH₵${Number(product.price).toFixed(2)}`;

        const description = document.createElement("p");

        description.textContent =
            product.description || "";

        card.append(
            image,
            heading,
            category,
            price,
            description
        );

        card.insertAdjacentHTML("beforeend", `
            <label>Choose Size:</label>

            <select class="jersey-size">
                <option value="S">Small</option>
                <option value="M">Medium</option>
                <option value="L">Large</option>
                <option value="XL">Extra Large</option>
                <option value="XXL">XXL</option>
            </select>

            <input class="custom-name"
                placeholder="Customer Name">

            <input class="custom-number"
                placeholder="Phone Number"
                type="number">

            <input class="quantity"
                type="number"
                min="1"
                value="1">

            <input class="team-name"
                type="text"
                placeholder="Enter Team/Jersey Name">

            <button type="button" class="add-cart-btn">
                ADD TO CART
            </button>
        `);

        card.querySelector(".team-name").value =
            product.team_name || "";

        card.querySelector(".add-cart-btn")
            .addEventListener("click", function () {

                addToCart(this);

            });

        container.appendChild(card);

    });
}


// 4. CATEGORY BUTTONS

function setupCategories() {

    const categoryButtons =
        document.querySelectorAll(".category-btn");

    categoryButtons.forEach(button => {

        button.addEventListener("click", function () {

            selectedCategory = this.dataset.category;

            categoryButtons.forEach(btn => {

                btn.classList.remove("active");

            });

            this.classList.add("active");

            displayProducts();

            document.getElementById("shop")
                .scrollIntoView({
                    behavior: "smooth"
                });

        });

    });
}


// 5. ADD JERSEY TO CART

async function addToCart(button) {

    // Verify customer login

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error || !data.session) {

        alert(
            "Please log in or create an account before ordering."
        );

        window.location.href = "login.html";

        return;
    }

    const product = button.closest(".product");

    const name = product.dataset.name;

    const price = Number(product.dataset.price);

    const size =
        product.querySelector(".jersey-size").value;

    const customName =
        product.querySelector(".custom-name").value;

    const customNumber =
        product.querySelector(".custom-number").value;

    const quantity =
        Number(product.querySelector(".quantity").value);

    const teamName =
        product.querySelector(".team-name").value;

    if (!quantity || quantity < 1) {

        alert("Please enter a valid quantity.");

        return;
    }

    cart.push({
        name,
        price,
        size,
        customName,
        customNumber,
        quantity,
        teamName
    });

    updateCart();

    alert("Jersey added to your cart!");

}


// 6. UPDATE SHOPPING CART

function updateCart() {

    const cartItems =
        document.getElementById("cart-items");

    const totalDisplay =
        document.getElementById("cart-total");

    let total = 0;

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML =
            "<p>Your cart is currently empty.</p>";

    }

    cart.forEach((item, index) => {

        const subtotal =
            item.price * item.quantity;

        total += subtotal;

        const cartItem =
            document.createElement("div");

        cartItem.className = "cart-item";

        const heading =
            document.createElement("h4");

        heading.textContent = item.name;

        const details =
            document.createElement("p");

        details.textContent =
            `Team/Jersey: ${item.teamName || "Not specified"} | ` +
            `Size: ${item.size} | ` +
            `Name: ${item.customName || "None"} | ` +
            `Number: ${item.customNumber || "None"} | ` +
            `Quantity: ${item.quantity} | ` +
            `Subtotal: GH₵${subtotal.toFixed(2)}`;

        const removeButton =
            document.createElement("button");

        removeButton.textContent = "Remove";

        removeButton.type = "button";

        removeButton.addEventListener("click", () => {

            removeFromCart(index);

        });

        cartItem.append(
            heading,
            details,
            removeButton
        );

        cartItems.appendChild(cartItem);

    });

    totalDisplay.textContent =
        total.toFixed(2);

}


// 7. REMOVE JERSEY FROM CART

function removeFromCart(index) {

    cart.splice(index, 1);

    updateCart();

}


// 8. CHECKOUT

function setupCheckout() {

    document.getElementById("checkout-btn")
        .addEventListener("click", async function () {

            if (cart.length === 0) {

                alert("Your shopping cart is empty!");

                return;
            }

            const { data: { session }, error } =
                await supabaseClient.auth.getSession();

            if (error) {

                alert(
                    "Unable to verify your login. Please try again."
                );

                console.error(error);

                return;
            }

            if (!session) {

                alert(
                    "Please log in or create an account before checkout."
                );

                window.location.href = "login.html";

                return;
            }

            const checkoutForm =
                document.getElementById("checkout-form");

            checkoutForm.style.display = "block";

            checkoutForm.scrollIntoView({
                behavior: "smooth"
            });

        });


    // SUBMIT ORDER

    document.getElementById("customer-order-form")
        .addEventListener("submit", async function (event) {

            event.preventDefault();

            if (cart.length === 0) {

                alert("Your shopping cart is empty!");

                return;
            }

            const submitButton =
                document.getElementById("place-order-btn");

            const message =
                document.getElementById("checkout-message");

            submitButton.disabled = true;

            message.textContent =
                "Checking your login...";

            try {

                const { data: { session }, error: authError } =
                    await supabaseClient.auth.getSession();

                if (authError) throw authError;

                if (!session) {

                    alert(
                        "Please log in before placing your order."
                    );

                    window.location.href = "login.html";

                    return;
                }

                const customerName =
                    document.getElementById("customer-name")
                        .value.trim();

                const phone =
                    document.getElementById("customer-phone")
                        .value.trim();

                const email =
                    document.getElementById("customer-email")
                        .value.trim();

                const address =
                    document.getElementById("delivery-address")
                        .value.trim();

                const total = cart.reduce(
                    (sum, item) =>
                        sum + item.price * item.quantity,
                    0
                );

                message.textContent =
                    "Submitting your order...";

                const { error } = await supabaseClient
                    .from("orders")
                    .insert([{
                        user_id: session.user.id,
                        customer_name: customerName,
                        phone: phone,
                        email: email ||
                            session.user.email || null,
                        delivery_address: address,
                        items: cart,
                        total: total,
                        status: "pending"
                    }]);

                if (error) throw error;

                message.textContent =
                    "Your order has been submitted successfully!";

                cart = [];

                updateCart();

                this.reset();

                setTimeout(() => {

                    document.getElementById("checkout-form")
                        .style.display = "none";

                    message.textContent = "";

                }, 4000);

            } catch (error) {

                console.error(
                    "Order submission error:",
                    error
                );

                message.textContent =
                    "Order error: " + error.message;

            } finally {

                submitButton.disabled = false;

            }

        });

}


// 9. START WEBSITE

document.addEventListener("DOMContentLoaded", function () {

    updateCart();

    setupAuthentication();

    setupCheckout();

    setupCategories();

    loadProducts();

});
