require("dotenv").config();
const express = require("express");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const { movieTitle = "The Great Adventure", quantity = 1, unit_amount = 2999 } = req.body;
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [{
        price_data: {
          currency: "usd",
          product_data: {
            name: `${movieTitle} - Movie Ticket`,
            description: `Movie ticket for ${movieTitle}`
          },
          unit_amount: unit_amount
        },
        quantity: quantity
      }],
      success_url: `${process.env.BASE_URL}/success.html`,
      cancel_url: `${process.env.BASE_URL}/cancel.html`
    });
    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;