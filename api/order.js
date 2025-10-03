// api/order.js
import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // 1. Get order data from frontend
    const { cart, customer } = req.body;

    if (!cart || !customer) {
      return res.status(400).json({ error: "Missing cart or customer info" });
    }

    // 2. Build Printify order object
    const orderData = {
      external_id: "order_" + Date.now(),
      label: "E.T Clothing Order",
      line_items: cart.map((item) => ({
        product_id: item.product_id, // from Printify
        variant_id: item.variant_id, // from Printify
        quantity: item.quantity,
      })),
      shipping_method: 1, // Standard shipping
      send_shipping_notification: true,
      address_to: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        email: customer.email,
        phone: customer.phone,
        country: customer.country,
        region: customer.region,
        address1: customer.address1,
        address2: customer.address2,
        city: customer.city,
        zip: customer.zip,
      },
    };

    // 3. Send to Printify API
    const response = await fetch("https://api.printify.com/v1/shops/YOUR_SHOP_ID/orders.json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.PRINTIFY_API_KEY}`, // secret in Vercel
      },
      body: JSON.stringify(orderData),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: "Printify error", details: data });
    }

    // 4. Success
    return res.status(200).json({ success: true, order: data });
  } catch (error) {
    return res.status(500).json({ error: "Server error", details: error.message });
  }
}
