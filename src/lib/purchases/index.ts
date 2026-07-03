/**
 * In-App Purchases (Module 7) behind a service interface. The app talks to
 * `purchases` — never to a vendor SDK directly — so we can ship a mock now and
 * drop in `react-native-purchases` (RevenueCat) later without touching the UI.
 *
 * To go live: `npx expo install react-native-purchases`, implement
 * RevenueCatPurchases against this interface, and select it when
 * `isRevenueCatConfigured` is true.
 */
import { isRevenueCatConfigured } from '@/lib/env';

export interface SubscriptionPackage {
  id: string;
  title: string;
  priceString: string;
  period: 'monthly' | 'yearly';
  /** Marketing badge, e.g. "Save 40%". */
  badge?: string;
}

export interface CustomerEntitlement {
  isPlus: boolean;
  willRenew: boolean;
  expiresAt: string | null;
}

export interface IPurchases {
  configure(): Promise<void>;
  getOfferings(): Promise<SubscriptionPackage[]>;
  purchase(packageId: string): Promise<CustomerEntitlement>;
  restore(): Promise<CustomerEntitlement>;
  getEntitlement(): Promise<CustomerEntitlement>;
}

const FREE: CustomerEntitlement = {
  isPlus: false,
  willRenew: false,
  expiresAt: null,
};

/** Mock implementation — realistic shape, no real billing. */
class MockPurchases implements IPurchases {
  private entitlement: CustomerEntitlement = FREE;

  async configure(): Promise<void> {}

  async getOfferings(): Promise<SubscriptionPackage[]> {
    return [
      { id: 'helios_monthly', title: 'Monthly', priceString: '$4.99', period: 'monthly' },
      {
        id: 'helios_yearly',
        title: 'Yearly',
        priceString: '$29.99',
        period: 'yearly',
        badge: 'Save 50%',
      },
    ];
  }

  async purchase(packageId: string): Promise<CustomerEntitlement> {
    this.entitlement = {
      isPlus: true,
      willRenew: true,
      expiresAt: new Date(
        Date.now() + (packageId.includes('yearly') ? 365 : 30) * 86400000
      ).toISOString(),
    };
    return this.entitlement;
  }

  async restore(): Promise<CustomerEntitlement> {
    return this.entitlement;
  }

  async getEntitlement(): Promise<CustomerEntitlement> {
    return this.entitlement;
  }
}

export const purchases: IPurchases = new MockPurchases();

/** True once real billing keys + SDK are wired. */
export const purchasesReady = isRevenueCatConfigured;
