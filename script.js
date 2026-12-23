// 8. CHECKOUT WITH PAYSTACK

function setupCheckout() {

    document.getElementById("checkout-btn")
        .addEventListener("click", async function () {

            if (cart.length === 0) {
                alert("Your shopping cart is empty!");
                return;
            }

            const { data: { session }, error } =
                await supabaseClient.auth.getSession();

            if (error || !session) {
                alert("Please log in before checkout.");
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


    // SUBMIT ORDER AND START PAYSTACK PAYMENT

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

            try {

                message.textContent = "Checking your login...";

                const { data: { session }, error: authError } =
                    await supabaseClient.auth.getSession();

                if (authError) throw authError;

                if (!session) {
                    alert("Please log in before ordering.");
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
                        .value.trim() || session.user.email;

                const address =
                    document.getElementById("delivery-address")
                        .value.trim();

                const total = cart.reduce(
                    (sum, item) =>
                        sum + item.price * item.quantity,
                    0
                );

                if (!email) {
                    throw new Error("A valid email address is required for Paystack.");
                }

                message.textContent = "Creating your order...";

                // 1. SAVE ORDER AS PENDING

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

                // 2. INITIALIZE PAYSTACK PAYMENT

                message.textContent =
                    "Connecting to Paystack...";

                const { data: payment, error: paymentError } =
                    await supabaseClient.functions.invoke(
                        "initialize-payment",
                        {
                            body: {
                                order_id: order.id,
                                callback_url:
                                    window.location.origin +
                                    "/payment-callback.html"
                            }
                        }
                    );

                if (paymentError) throw paymentError;

                if (!payment || !payment.authorization_url) {
                    throw new Error(
                        "Paystack did not return a payment link."
                    );
                }

                // 3. REDIRECT CUSTOMER TO PAYSTACK

                message.textContent =
                    "Redirecting you to Paystack...";

                window.location.assign(payment.authorization_url);

            } catch (error) {

                console.error("Payment error:", error);

                message.textContent =
                    "Payment error: " + error.message;

                submitButton.disabled = false;

            }

        });

}
