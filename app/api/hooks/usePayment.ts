import { useMutation, useQuery } from '@tanstack/react-query';
import { createRazorpayOrder, verifyRazorpayPayment, getPaymentStatus, verifyPayment } from '../services/paymentService';

export const useCreateRazorpayOrder = () => useMutation({ mutationFn: createRazorpayOrder });
export const useVerifyRazorpayPayment = () => useMutation({ mutationFn: verifyRazorpayPayment });
export const useVerifyPayment = (orderId?: string | number) =>
  useQuery({ queryKey: ['verifyPayment', orderId], queryFn: () => verifyPayment(orderId!), enabled: orderId != null });

export { createRazorpayOrder, verifyRazorpayPayment, getPaymentStatus, verifyPayment };
