import { Payment, PaymentStatus, PaymentRepository, RepositoryConfig } from '../types';

class MockPaymentRepository implements PaymentRepository {
  private payments: Map<string, Payment> = new Map();
  private idCounter = 1;

  async create(paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Payment> {
    const id = `mock-${this.idCounter++}`;
    const now = new Date();
    const payment: Payment = {
      ...paymentData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.payments.set(id, payment);
    return payment;
  }

  async findById(id: string): Promise<Payment | null> {
    return this.payments.get(id) || null;
  }

  async findByProviderPaymentId(provider: string, providerPaymentId: string): Promise<Payment | null> {
    for (const payment of this.payments.values()) {
      if (payment.provider === provider && payment.providerPaymentId === providerPaymentId) {
        return payment;
      }
    }
    return null;
  }

  async updateStatus(id: string, status: PaymentStatus, metadata?: Record<string, any>): Promise<Payment> {
    const payment = this.payments.get(id);
    if (!payment) {
      throw new Error(`Payment with id ${id} not found`);
    }
    payment.status = status;
    payment.updatedAt = new Date();
    if (metadata) {
      payment.metadata = { ...payment.metadata, ...metadata };
    }
    return payment;
  }

  async list(options?: { limit?: number; offset?: number; provider?: string }): Promise<Payment[]> {
    const { limit = 50, offset = 0, provider } = options || {};
    const payments = Array.from(this.payments.values());
    const filtered = provider ? payments.filter(p => p.provider === provider) : payments;
    return filtered.slice(offset, offset + limit);
  }
}

export default (config: RepositoryConfig): PaymentRepository => {
  if (config.type !== 'mock') {
    throw new Error('Invalid config type for mock repository');
  }
  return new MockPaymentRepository();
};
