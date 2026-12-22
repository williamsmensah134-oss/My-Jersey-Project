function orderJersey(productName) {

    // Replace this with your WhatsApp number
    // Use your country code without the + sign

    const phoneNumber = "233544631876";

    const message = "Hello Pathy Jersey Hub! I want to order: " + productName;

    const whatsappURL =
        "https://wa.me/" + phoneNumber +
        "?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}