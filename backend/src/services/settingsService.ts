import { db } from '../db/index.js';
import { systemSettings } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export interface PaymentSettings {
  enableCOD: boolean;
  enableBankTransfer: boolean;
  enableMomo: boolean;
  enableZaloPay: boolean;
  enableVNPay: boolean;
  bankName: string;
  bankAccount: string;
  bankOwner: string;
}

export interface StoreSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  currency: string;
  language: string;
}

export interface ShippingSettings {
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  enableFreeShipping: boolean;
  enableExpressShipping: boolean;
}

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  enableCOD: true,
  enableBankTransfer: true,
  enableMomo: false,
  enableZaloPay: false,
  enableVNPay: true,
  bankName: 'VCB - Ngân hàng TMCP Ngoại thương Việt Nam',
  bankAccount: '1234567890',
  bankOwner: 'CONG TY LUXPHONE',
};

const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'LUXPHONE',
  storeEmail: 'contact@luxphone.vn',
  storePhone: '1900 6868',
  storeAddress: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
  currency: 'VND',
  language: 'vi',
};

const DEFAULT_SHIPPING_SETTINGS: ShippingSettings = {
  freeShippingThreshold: 5000000,
  standardShippingFee: 30000,
  expressShippingFee: 50000,
  enableFreeShipping: true,
  enableExpressShipping: true,
};

class SettingsService {
  /**
   * Get settings by key with default fallback
   */
  async getSettings<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const result = await db
        .select()
        .from(systemSettings)
        .where(eq(systemSettings.key, key))
        .limit(1);

      if (result.length > 0) {
        return result[0].value as T;
      }

      return defaultValue;
    } catch (error) {
      console.error(`Error fetching settings for key ${key}:`, error);
      return defaultValue;
    }
  }

  /**
   * Save settings by key
   */
  async saveSettings<T extends object>(key: string, value: T): Promise<T> {
    try {
      await db
        .insert(systemSettings)
        .values({
          key,
          value: value as any,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: systemSettings.key,
          set: {
            value: value as any,
            updatedAt: new Date(),
          },
        });

      return value;
    } catch (error) {
      console.error(`Error saving settings for key ${key}:`, error);
      throw error;
    }
  }

  // Helper methods for specific settings
  async getPaymentSettings(): Promise<PaymentSettings> {
    return this.getSettings<PaymentSettings>('payment_settings', DEFAULT_PAYMENT_SETTINGS);
  }

  async savePaymentSettings(settings: PaymentSettings): Promise<PaymentSettings> {
    return this.saveSettings<PaymentSettings>('payment_settings', settings);
  }

  async getStoreSettings(): Promise<StoreSettings> {
    return this.getSettings<StoreSettings>('store_settings', DEFAULT_STORE_SETTINGS);
  }

  async saveStoreSettings(settings: StoreSettings): Promise<StoreSettings> {
    return this.saveSettings<StoreSettings>('store_settings', settings);
  }
  
  async getShippingSettings(): Promise<ShippingSettings> {
    return this.getSettings<ShippingSettings>('shipping_settings', DEFAULT_SHIPPING_SETTINGS);
  }

  async saveShippingSettings(settings: ShippingSettings): Promise<ShippingSettings> {
    return this.saveSettings<ShippingSettings>('shipping_settings', settings);
  }
}

export default new SettingsService();
