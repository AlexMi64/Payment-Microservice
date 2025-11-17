import express from 'express';
import { loadConfig } from './config';
import { loadProvider } from './utils/providerLoader';
import { PaymentRepository } from './types';
import mockRepo from './repositories/mock';

const app = express();
const config = loadConfig();

// Middleware
app.use(express.json());

// Providers registry
const providers: { [key: string]: any } = {};
const setupProviders = async () => {
  const stripeProvider = await loadProvider('stripe', {
    name: 'stripe',
    secrets: { STRIPE_SECRET_KEY: config.providers.stripe.secretKey },
  });
  if (stripeProvider) {
    providers.stripe = stripeProvider;
  }

  // Add other providers as implemented
};

// Repository
let repository: PaymentRepository = mockRepo({
  type: 'mock',
  config: {},
});

// API Routes
app.post('/payments', async (req, res) => {
  try {
    const { amount, currency, description, provider, metadata } = req.body;

    if (!providers[provider]) {
      res.status(400).json({ error: 'Provider not supported' });
      return;
    }

    const result = await providers[provider].createPayment({
      amount,
      currency,
      description,
      provider,
      metadata,
    });

    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }

    const saved = await repository.create(result.payment!);
    res.json(saved);
    return;
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
    return;
  }
});

app.get('/payments/:id', async (req, res) => {
  try {
    const payment = await repository.findById(req.params.id);
    if (!payment) {
      res.status(404).json({ error: 'Payment not found' });
      return;
    }
    res.json(payment);
    return;
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
    return;
  }
});

app.get('/payments', async (req, res) => {
  try {
    const { limit, offset } = req.query;
    const payments = await repository.list({
      limit: parseInt(limit as string) || 50,
      offset: parseInt(offset as string) || 0,
    });
    res.json(payments);
    return;
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
    return;
  }
});

// Webhook routes
app.post('/webhooks/stripe', async (req, res) => {
  try {
    const payment = await providers.stripe?.webHookHandler(req.body);
    if (payment) {
      await repository.updateStatus(payment.id, payment.status);
    }
    res.json({ received: true });
    return;
  } catch (error) {
    res.status(500).json({ error: 'Webhook processing error' });
    return;
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
  return;
});

// Start server
setupProviders().then(() => {
  app.listen(config.port, () => {
    console.log(`Payment microservice running on port ${config.port}`);
  });
});
