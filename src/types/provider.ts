import { Payment, CreatePaymentRequest, PaymentResult } from './payment';

export interface PaymentProviderConfig {
  name: string;
  secrets: Record<string, string>;
}

export interface PaymentProvider {
  name: string;
  config: PaymentProviderConfig;
  createPayment: (request: CreatePaymentRequest) => Promise<PaymentResult>;
  getPayment: (paymentId: string) => Promise<PaymentResult>;
  webHookHandler?: (payload: any) => Promise<Payment | null>;
}

export type ProviderModule = {
  default: (config: PaymentProviderConfig) => PaymentProvider;
};
