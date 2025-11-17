import Stripe from 'stripe';
import { Payment, PaymentStatus, CreatePaymentRequest, PaymentResult, PaymentProvider, PaymentProviderConfig, ProviderType } from '../../types';

class StripePaymentProvider implements PaymentProvider {
  name: string = 'stripe';
  config: PaymentProviderConfig;
  private stripe: Stripe;

  constructor(config: PaymentProviderConfig) {
    this.config = config;
    const secretKey = this.config.secrets.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is required');
    }
    this.stripe = new Stripe(secretKey, {
      apiVersion: '2023-10-16',
    });
  }

  async createPayment(request: CreatePaymentRequest): Promise<PaymentResult> {
    try {
      const createParams: any = {
        amount: Math.round(request.amount * 100),
        currency: request.currency.toLowerCase(),
      };
      if (request.description) createParams.description = request.description;
      if (request.metadata) createParams.metadata = request.metadata;

      const paymentIntent = await this.stripe.paymentIntents.create(createParams);

      const payment: Payment = {
        id: `stripe-${paymentIntent.id}`,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency.toUpperCase(),
        provider: 'stripe' as ProviderType,
        providerPaymentId: paymentIntent.id,
        status: 'pending',
        metadata: paymentIntent.metadata,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      if (paymentIntent.description) payment.description = paymentIntent.description;

      return { success: true, payment };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getPayment(paymentId: string): Promise<PaymentResult> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentId);

      const payment: Payment = {
        id: `stripe-${paymentIntent.id}`,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency.toUpperCase(),
        provider: 'stripe' as ProviderType,
        providerPaymentId: paymentIntent.id,
        status: this.mapStripeStatus(paymentIntent.status),
        metadata: paymentIntent.metadata,
        createdAt: new Date(paymentIntent.created * 1000),
        updatedAt: new Date(),
      };
      if (paymentIntent.description) payment.description = paymentIntent.description;

      return { success: true, payment };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private mapStripeStatus(status: Stripe.PaymentIntent.Status): PaymentStatus {
    switch (status) {
      case 'succeeded':
        return 'completed';
      case 'canceled':
        return 'cancelled';
      case 'requires_payment_method':
      case 'requires_confirmation':
      case 'requires_action':
      case 'processing':
        return 'pending';
      case 'requires_capture':
        return 'processing';
      default:
        return 'failed';
    }
  }

  async webHookHandler(payload: any): Promise<Payment | null> {
    // Basic webhook handling - in production would verify signature
    const event = payload;

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const payment: Payment = {
        id: `stripe-${paymentIntent.id}`,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency.toUpperCase(),
        provider: 'stripe' as ProviderType,
        providerPaymentId: paymentIntent.id,
        status: 'completed',
        metadata: paymentIntent.metadata,
        createdAt: new Date(paymentIntent.created * 1000),
        updatedAt: new Date(),
      };
      if (paymentIntent.description) payment.description = paymentIntent.description;
      return payment;
    }

    return null;
  }
}

export default (config: PaymentProviderConfig): PaymentProvider => {
  return new StripePaymentProvider(config);
};
