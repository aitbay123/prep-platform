import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
    apiVersion: '2026-02-25.clover', // Required for strict typings in new stripe package
    appInfo: {
        name: 'Prep Platform',
        version: '0.1.0'
    }
});
