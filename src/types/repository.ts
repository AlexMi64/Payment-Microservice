import { Payment, CreatePaymentRequest, PaymentStatus } from './payment';

export interface RepositoryConfig {
  type: 'http' | 'postgresql' | 'mock';
  config: Record<string, any>;
}

export interface PaymentRepository {
  create: (paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Payment>;
  findById: (id: string) => Promise<Payment | null>;
  findByProviderPaymentId: (provider: string, providerPaymentId: string) => Promise<Payment | null>;
  updateStatus: (id: string, status: PaymentStatus, metadata?: Record<string, any>) => Promise<Payment>;
  list: (options?: { limit?: number; offset?: number; provider?: string }) => Promise<Payment[]>;
}

export type RepositoryModule = {
  default: (config: RepositoryConfig) => PaymentRepository;
};
