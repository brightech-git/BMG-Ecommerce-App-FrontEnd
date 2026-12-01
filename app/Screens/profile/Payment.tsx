import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../Navigations/RootStackParamList';
import { ThemedText as Text } from '../../components/common/ThemedText';
import { Loader } from '../../components/common/StateViews';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { createRazorpayOrder, verifyRazorpayPayment, RazorpayCheckoutOptions, RazorpayPaymentProof } from '../../api/services/paymentService';
import { getInMemoryToken } from '../../api/axiosInstance';

type Props = StackScreenProps<RootStackParamList, 'Payment'>;

const Payment = ({ route, navigation }: Props) => {
  const { orderId, paymentMode } = route.params;
  const { colors: C } = useTheme();
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('Opening Razorpay checkout...');
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  const started = useRef(false);
  const mounted = useRef(true);
  const options = useRef<RazorpayCheckoutOptions | null>(null);
  const proof = useRef<RazorpayPaymentProof | null>(null);

  const startPayment = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      if (paymentMode === 'COD') {
        navigation.replace('PaymentStatus', { orderId, mode: 'cod' });
        return;
      }
      if (Platform.OS === 'web') throw new Error('Please use the Android or iOS app to pay with Razorpay.');

      // A verification retry must never open checkout and charge the customer again.
      if (!proof.current) {
        const { default: RazorpayCheckout } = await import('react-native-razorpay');
        if (!options.current) {
          setMessage('Preparing your secure payment...');
          const response = await createRazorpayOrder(orderId);
          console.log('[Payment] create-order response:', JSON.stringify(response, null, 2));
          const checkout = response.checkoutOptions;
          if (!checkout?.key || !checkout.order_id || !Number.isFinite(Number(checkout.amount)) || Number(checkout.amount) <= 0) {
            throw new Error('The payment server returned incomplete Razorpay checkout details.');
          }
          if (response.orderId !== String(orderId) || response.razorpayOrderId !== checkout.order_id) {
            throw new Error('Payment order details do not match your order.');
          }
          options.current = { ...checkout, theme: { ...checkout.theme, color: C.primary } };
          console.log('[Payment] Razorpay order ID:', checkout.order_id);
        }
        if (!mounted.current) return;
        setMessage('Complete your payment in Razorpay...');
        const result = await RazorpayCheckout.open(options.current);
        if (result.razorpay_order_id !== options.current.order_id || !result.razorpay_payment_id || !result.razorpay_signature) {
          throw new Error('Razorpay returned incomplete payment confirmation. Check My Orders before paying again.');
        }
        proof.current = {
          razorpay_order_id: result.razorpay_order_id,
          razorpay_payment_id: result.razorpay_payment_id,
          razorpay_signature: result.razorpay_signature,
        };
        console.log('[Payment] Razorpay payment ID:', result.razorpay_payment_id);
      }
      if (mounted.current) setMessage('Verifying your payment...');
      console.log('[Payment] Verify payload:', JSON.stringify(proof.current, null, 2));
      console.log('[Payment] Token present:', !!getInMemoryToken());
      await verifyRazorpayPayment(proof.current);
      if (mounted.current) navigation.replace('PaymentStatus', { orderId, mode: 'online' });
    } catch (failure: any) {
      console.log('[Payment] Razorpay error:', failure?.code ?? '', failure?.description ?? failure?.message ?? 'Payment interrupted');
      console.log('[Payment] Error full:', JSON.stringify({ code: failure?.code, description: failure?.description, message: failure?.message, status: failure?.response?.status, data: failure?.response?.data }, null, 2));
      if (mounted.current) {
        setError(proof.current
          ? 'Your payment was submitted, but confirmation is unavailable. Retry confirmation or check My Orders before paying again.'
          : (failure?.description ?? failure?.message ?? 'Payment was cancelled or could not be completed. You can retry for this same order.'));
      }
    } finally {
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }, [orderId, paymentMode, navigation, C.primary]);

  useEffect(() => {
    mounted.current = true;
    navigation.setOptions({ gestureEnabled: false });
    if (!started.current) {
      started.current = true;
      void startPayment();
    }
    return () => { mounted.current = false; };
  }, [navigation, startPayment]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => busy);
    return () => subscription.remove();
  }, [busy]);

  return (
    <View style={[styles.safe, { backgroundColor: C.background }]}>
      <StatusBar barStyle={C.statusBar} backgroundColor={C.card} />
      <View style={[styles.header, { backgroundColor: C.card, borderBottomColor: C.borderColor }]}>
        <TouchableOpacity style={styles.headerButton} disabled={busy} onPress={() => navigation.goBack()} accessibilityLabel="Go back" accessibilityRole="button">
          <Feather name="arrow-left" size={22} color={busy ? C.textDisabled : C.title} />
        </TouchableOpacity>
        <Text variant="h5" style={styles.title}>Secure Payment</Text>
        <View style={styles.headerButton} />
      </View>
      {busy ? <Loader message={message} /> : (
        <View style={styles.center}>
          <Feather name="shield" size={40} color={C.primary} />
          <Text variant="h5">{proof.current ? 'Confirm your payment' : 'Complete your payment'}</Text>
          <Text style={[styles.description, { color: C.text }]}>{error}</Text>
          <Text variant="caption" style={{ color: C.textLight }}>Order {String(orderId)}</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: C.primary }]} onPress={() => void startPayment()}>
            <Text variant="button" style={{ color: C.white }}>{proof.current ? 'Retry confirmation' : 'Retry Razorpay payment'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.ordersButton} onPress={() => navigation.navigate('Myorder')}>
            <Text variant="button" style={{ color: C.secondary }}>View My Orders</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.lg },
  description: { textAlign: 'center' },
  button: { paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, borderRadius: SPACING.md },
  ordersButton: { padding: SPACING.md },
});

export default Payment;
