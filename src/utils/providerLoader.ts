import { PaymentProvider, PaymentProviderConfig, ProviderType } from '../types';

export interface ProviderRegistry {
  [key: string]: PaymentProvider;
}

export const loadProvider = async (
  providerName: ProviderType,
  config: PaymentProviderConfig
): Promise<PaymentProvider | null> => {
  try {
    const module = await import(`../providers/${providerName}/index.ts`);
    return module.default(config);
  } catch (error) {
    console.error(`Failed to load provider ${providerName}:`, error);
    return null;
  }
};
