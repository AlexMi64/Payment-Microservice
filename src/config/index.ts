import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  port: number;
  env: string;
  providers: {
    stripe: {
      secretKey: string;
      webhookSecret: string;
    };
    yookassa: {
      shopId: string;
      secretKey: string;
      webhookUrl: string;
    };
    tron: {
      network: string;
      apiKey: string;
    };
    ton: {
      endpoint: string;
      apiKey: string;
    };
  };
  database: {
    url: string;
  };
  redis: {
    url: string;
  };
  logging: {
    level: string;
  };
}

export const loadConfig = (): AppConfig => {
  return {
    port: parseInt(process.env.PORT || '3000', 10),
    env: process.env.NODE_ENV || 'development',
    providers: {
      stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || '',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
      },
      yookassa: {
        shopId: process.env.YOOKASSA_SHOP_ID || '',
        secretKey: process.env.YOOKASSA_SECRET_KEY || '',
        webhookUrl: process.env.YOOKASSA_WEBHOOK_URL || '',
      },
      tron: {
        network: process.env.TRON_NETWORK || 'mainnet',
        apiKey: process.env.TRON_API_KEY || '',
      },
      ton: {
        endpoint: process.env.TON_ENDPOINT || 'https://toncenter.com/api/v2/getAddressInformation',
        apiKey: process.env.TON_API_KEY || '',
      },
    },
    database: {
      url: process.env.DATABASE_URL || '',
    },
    redis: {
      url: process.env.REDIS_URL || '',
    },
    logging: {
      level: process.env.LOG_LEVEL || 'info',
    },
  };
};
