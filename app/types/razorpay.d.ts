declare module 'react-native-razorpay' {
  import type { RazorpayCheckoutOptions, RazorpayPaymentProof } from '../api/services/paymentService';
  const RazorpayCheckout: {
    open(options: RazorpayCheckoutOptions): Promise<RazorpayPaymentProof>;
  };
  export default RazorpayCheckout;
}
