export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export type ProviderType = 'stripe' | 'yookassa' | 'tron' | 'ton';

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  description?: string;
  provider: ProviderType;
  providerPaymentId?: string;
  status: PaymentStatus;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentRequest {
  amount: number;
  currency: string;
  description?: string;
  provider: ProviderType;
  metadata?: Record<string, any>;
}

export interface PaymentResult {
  success: boolean;
  payment?: Payment;
  error?: string;
}

export interface WebhookPayload {
  provider: ProviderType;
  rawPayload: any;
  processedAt: Date;
}
