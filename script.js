// LOAD JERSEYS FROM SUPABASE

async function loadProducts() {
    const container = document.getElementById("products-container");

    container.innerHTML = "<p>Loading jerseys...</p>";

    const { data: products, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Product loading error:", error);
        container.innerHTML = "<p>Unable to load jerseys. Please try again.</p>";
        return;
    }

    if (!products || products.length === 0) {
        container.innerHTML = "<p>No jerseys available yet.</p>";
        return;
    }

    container.innerHTML = "";

    products.forEach(product => {
        const card = document.createElement("div");

        card.className = "product";
        card.dataset.name = product.name;
        card.dataset.price = product.price;

        const image = document.createElement("img");
        image.src = product.image_url || "club.jpeg";
        image.alt = product.name;

        const heading = document.createElement("h3");
        heading.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = `GH₵${Number(product.price).toFixed(2)}`;

        const description = document.createElement("p");
        description.textContent = product.description || "";

        card.appendChild(image);
        card.appendChild(heading);
        card.appendChild(price);
        card.appendChild(description);

        card.innerHTML += `
            <label>Choose Size:</label>
            <select class="jersey-size">
                <option value="S">Small</option>
                <option value="M">Medium</option>
                <option value="L">Large</option>
                <option value="XL">Extra Large</option>
                <option value="XXL">XXL</option>
            </select>

            <input class="custom-name" placeholder="Customer Name">
            <input class="custom-number" placeholder="Phone Number" type="number">
            <input class="quantity" type="number" min="1" value="1">
            <input class="team-name" type="text"
                placeholder="Enter Team/Jersey Name"
                value="${product.team_name || ""}">

            <button onclick="addToCart(this)">ADD TO CART</button>
        `;

        container.appendChild(card);
    });
}

// Load products when the page opens
document.addEventListener("DOMContentLoaded", loadProducts);
    
 
// PATHY JERSEY HUB SHOPPING CART

let cart = [];

function addToCart(button) {
    const product = button.closest(".product");

    const name = product.dataset.name;
    const teamName = product.querySelector(".team-name").value;
    const price = Number(product.dataset.price);
    const size = product.querySelector(".jersey-size").value;
    const customName = product.querySelector(".custom-name").value;
    const customNumber = product.querySelector(".custom-number").value;
    const quantity = Number(product.querySelector(".quantity").value);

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

function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const totalDisplay = document.getElementById("cart-total");

    let total = 0;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is currently empty.</p>";
    }

    cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        cartItems.innerHTML += `
            <div class="cart-item">
                <h4>${item.name}</h4>
                <p>Team/Jersey: ${item.teamName || "Not specified"}</p>
                <p>Size: ${item.size}</p>
                <p>Custom Name: ${item.customName || "None"}</p>
                <p>Number: ${item.customNumber || "None"}</p>
                <p>Quantity: ${item.quantity}</p>
                <p>Subtotal: GH₵${subtotal.toFixed(2)}</p>
                <button onclick="removeFromCart(${index})">
                    Remove
                </button>
            </div>
        `;
    });

    totalDisplay.textContent = total.toFixed(2);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

// OPEN CUSTOMER CHECKOUT
document.getElementById("checkout-btn").addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    const checkoutForm = document.getElementById("checkout-form");

    checkoutForm.style.display = "block";
    checkoutForm.scrollIntoView({ behavior: "smooth" });
});


// SUBMIT CUSTOMER ORDER TO SUPABASE
document.getElementById("customer-order-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    const customerName = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const address = document.getElementById("delivery-address").value.trim();

    const submitButton = document.getElementById("place-order-btn");
    const message = document.getElementById("checkout-message");

    const total = cart.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
    }, 0);

    submitButton.disabled = true;
    message.textContent = "Submitting your order...";

    try {
        const { error } = await supabaseClient
            .from("orders")
            .insert([{
                customer_name: customerName,
                phone: phone,
                email: email || null,
                delivery_address: address,
                items: cart,
                total: total,
                status: "pending"
            }]);

        if (error) throw error;

        message.textContent = "Your order has been submitted successfully!";

        cart = [];
        updateCart();

        this.reset();

        setTimeout(() => {
            document.getElementById("checkout-form").style.display = "none";
            message.textContent = "";
        }, 4000);

    } catch (error) {
        console.error("Order submission error:", error);
        message.textContent = "Unable to submit your order. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
});
if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    let message = "Hello Pathy Jersey Hub! I want to order:\n\n";
    let total = 0;

    cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        message += `${index + 1}. ${item.name}\n`;
        message += `Team/Jersey: ${item.teamName || "Not specified"}\n`;
        message += `Size: ${item.size}\n`;
        message += `Name: ${item.customName || "None"}\n`;
        message += `Number: ${item.customNumber || "None"}\n`;
        message += `Quantity: ${item.quantity}\n`;
        message += `Price: GH₵${subtotal.toFixed(2)}\n\n`;
    });

    message += `TOTAL: GH₵${total.toFixed(2)}`;

    const whatsappNumber = "233544631876";
const whatsappLink =
    "https://wa.me/" + whatsappNumber +
    "?text=" + encodeURIComponent(message);

alert("Your order has been prepared successfully! Please continue to WhatsApp to send your order.");

window.open(whatsappLink, "_blank");
    // CLEAR CART AFTER CHECKOUT
cart = [];
updateCart();
   const notification = document.getElementById("order-notification");

notification.style.display = "block"; 

}); 

