import { callApi } from '../apiClient';
import { PAYMENT } from '../endpoints';

export interface RazorpayCheckoutOptions {
  key: string;
  order_id: string;
  amount: number | string;
  currency: string;
  name: string;
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  notes?: Record<string, string>;
  [key: string]: unknown;
}

export interface RazorpayOrderResponse {
  orderId: string;
  razorpayOrderId: string;
  checkoutOptions: RazorpayCheckoutOptions;
}

export interface RazorpayPaymentProof {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export const createRazorpayOrder = (orderId: string | number) =>
  callApi<{ orderId: string }, RazorpayOrderResponse>({
    method: 'post', url: PAYMENT.RAZORPAY_CREATE_ORDER,
    data: { orderId: String(orderId) }, alertOnSessionExpired: true,
  });

// The server verifies the signature and payment; the SDK callback alone is not proof of payment.
export const verifyRazorpayPayment = (proof: RazorpayPaymentProof) =>
  callApi<RazorpayPaymentProof, any>({
    method: 'post', url: PAYMENT.RAZORPAY_VERIFY,
    data: proof, alertOnSessionExpired: true,
  });

export const getPaymentStatus = (orderId: string | number) =>
  callApi<null, any>({
    method: 'get',
    url: PAYMENT.RAZORPAY_STATUS.replace(':orderId', encodeURIComponent(String(orderId))),
  });

export const verifyPayment = getPaymentStatus;
