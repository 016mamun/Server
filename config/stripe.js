const Stripe = require('stripe');

/**
 * Initializes and exports a pre-configured Stripe client.
 * The secret key is read from the environment so it is never hard-coded.
 */
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = stripe;
