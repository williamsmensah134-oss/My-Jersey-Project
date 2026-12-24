// 8. CHECKOUT WITH PAYSTACK

function setupCheckout() {

    const checkoutButton = document.getElementById("checkout-btn");
    const checkoutForm = document.getElementById("checkout-form");
    const customerOrderForm = document.getElementById("customer-order-form");
    const submitButton = document.getElementById("place-order-btn");
    const message = document.getElementById("checkout-message");

    // CHECK THAT ALL REQUIRED ELEMENTS EXIST

    if (
        !checkoutButton ||
        !checkoutForm ||
        !customerOrderForm ||
        !submitButton ||
        !message
    ) {
        console.error("Checkout elements are missing from index.html.");
        return;
    }

    // SHOW CHECKOUT FORM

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


    // PROCESS CUSTOMER ORDER AND PAYSTACK PAYMENT

    customerOrderForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        console.log("Checkout form submitted.");

        if (cart.length === 0) {
            message.textContent = "Your shopping cart is empty!";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Processing...";

        try {

            message.textContent = "Checking your login...";

            // 1. CHECK CUSTOMER LOGIN

            const { data: { session }, error: authError } =
                await supabaseClient.auth.getSession();

            if (authError) throw authError;

            if (!session) {
                message.textContent = "Please log in before placing your order.";
                window.location.href = "login.html";
                return;
            }

            // 2. GET CUSTOMER DETAILS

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
                throw new Error("Please complete all required customer details.");
            }

            // 3. CALCULATE ORDER TOTAL

            const total = cart.reduce(function (sum, item) {

                const price = Number(item.price);
                const quantity = Number(item.quantity);

                if (
                    !Number.isFinite(price) ||
                    !Number.isFinite(quantity) ||
                    price < 0 ||
                    quantity < 1
                ) {
                    throw new Error("Your cart contains an invalid product.");
                }

                return sum + (price * quantity);

            }, 0);

            if (!Number.isFinite(total) || total <= 0) {
                throw new Error("Your order total is invalid.");
            }

            message.textContent = "Creating your order...";

            // 4. SAVE ORDER IN SUPABASE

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
                throw new Error("Your order could not be created.");
            }

            // 5. INITIALIZE PAYSTACK PAYMENT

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

            if (paymentError) throw paymentError;

            if (
                !payment ||
                !payment.authorization_url
            ) {
                throw new Error(
                    payment?.message ||
                    "Paystack did not return a payment link."
                );
            }

            // 6. REDIRECT CUSTOMER TO PAYSTACK

            message.textContent = "Redirecting you to Paystack...";

            window.location.assign(payment.authorization_url);

        } catch (error) {

            console.error("Payment error:", error);

            message.textContent =
                "Unable to process your order: " +
                (error.message || "Please try again.");

            submitButton.disabled = false;
            submitButton.textContent = "Place Order";

        }

    });

}
