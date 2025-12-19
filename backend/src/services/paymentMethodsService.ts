import { db } from '../db/index.js';
import { orders } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import settingsService from './settingsService.js';

export interface BankTransferInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch?: string;
}

export interface PaymentDetails {
  method: 'cod' | 'bank_transfer' | 'stripe';
  bankInfo?: BankTransferInfo;
  customerTransferNote?: string;
  stripeSessionId?: string;
}

/**
 * Get bank account info for bank transfer payments
 */
export async function getBankAccountInfo(): Promise<BankTransferInfo> {
  const settings = await settingsService.getPaymentSettings();
  
  return {
    bankName: settings.bankName || 'VCB - Ngân hàng TMCP Ngoại thương Việt Nam',
    accountNumber: settings.bankAccount || '1234567890',
    accountHolder: settings.bankOwner || 'CONG TY LUXPHONE',
    branch: 'Chi nhánh TP.HCM',
  } as BankTransferInfo; // Cast to ensure consistent return type
}

/**
 * Prepare payment details based on payment method
 */
export async function preparePaymentDetails(
  paymentMethod: 'cod' | 'bank_transfer' | 'stripe',
  orderNumber: string,
  bankTransferNote?: string
): Promise<object | null> {
  switch (paymentMethod) {
    case 'bank_transfer':
      const bankInfo = await getBankAccountInfo();
      return {
        method: 'bank_transfer',
        bankInfo,
        customerTransferNote: bankTransferNote || `LUXPHONE ${orderNumber}`,
        instructions: [
          'Vui lòng chuyển khoản chính xác số tiền đơn hàng',
          'Ghi rõ nội dung chuyển khoản: ' + (bankTransferNote || `LUXPHONE ${orderNumber}`),
          'Đơn hàng sẽ được xử lý sau khi xác nhận thanh toán (1-2 giờ)',
        ],
      };
    
    case 'stripe':
      return {
        method: 'stripe',
        instructions: ['Thanh toán trực tuyến qua Stripe', 'Hỗ trợ các loại thẻ quốc tế'],
      };
    
    case 'cod':
    default:
      return {
        method: 'cod',
        instructions: [
          'Thanh toán khi nhận hàng',
          'Vui lòng kiểm tra hàng trước khi thanh toán',
          'Chấp nhận tiền mặt hoặc quẹt thẻ tại nhà',
        ],
      };
  }
}

/**
 * Confirm bank transfer payment (for admin/webhook)
 */
export async function confirmBankTransferPayment(orderId: string): Promise<boolean> {
  try {
    await db
      .update(orders)
      .set({
        paidAt: new Date(),
        status: 'processing', // Change to processing after payment confirmed
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId));
    
    return true;
  } catch (error) {
    console.error('Error confirming bank transfer payment:', error);
    throw error;
  }
}

/**
 * Get payment instructions for an order
 */
export function getPaymentInstructions(
  paymentMethod: 'cod' | 'bank_transfer' | 'stripe',
  paymentDetails: any
): string[] {
  if (paymentDetails && paymentDetails.instructions) {
    return paymentDetails.instructions;
  }
  
  // Fallback instructions
  switch (paymentMethod) {
    case 'bank_transfer':
      return [
        'Vui lòng chuyển khoản theo thông tin tài khoản được cung cấp',
        'Đơn hàng sẽ được xử lý sau khi xác nhận thanh toán',
      ];
    case 'stripe':
      return ['Thanh toán trực tuyến qua cổng thanh toán Stripe'];
    case 'cod':
    default:
      return ['Thanh toán khi nhận hàng'];
  }
}

export default {
  getBankAccountInfo,
  preparePaymentDetails,
  confirmBankTransferPayment,
  getPaymentInstructions,
};
