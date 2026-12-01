import { ThemedText as Text } from '../../components/common/ThemedText';
// app/Screens/profile/Checkout.tsx
// Website: /checkout.
// KEY FIX: itemId must be Number(TAGKEY) — the piece-level unique numeric identifier.
// KEY FIX: shippingFee now calculated live via /shipping/calculate (destPincode + weightInGrams).
// KEY FIX: totalAmount = subtotal + shippingFee (grandTotal).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView, StatusBar, ActivityIndicator, Modal, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../Navigations/RootStackParamList';
import { COLORS, FONTS, SIZES, TYPE_SCALE } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../api/hooks/useCart';
import { useAddresses } from '../../api/hooks/useAddresses';
import { useProfile } from '../../api/hooks/useProfile';
import { createOrder, CreateOrderPayload } from '../../api/services/orderService';
import { Loader, EmptyState } from '../../components/common/StateViews';
import WebViewWarmup from '../../components/common/WebViewWarmup';
import { toastError } from '../../utils/toast';
import { axiosInstance } from '../../api/axiosInstance';
import { SHIPPING } from '../../api/endpoints';

type Nav = StackNavigationProp<RootStackParamList>;
type CheckoutRoute = RouteProp<RootStackParamList, 'Checkout'>;

const num = (v: any): number => {
  const n = parseFloat(String(v ?? '0').replace(/[^0-9.]/g, ''));
  return isNaN(n) ? 0 : n;
};

// Discounted price shown to user (FinalAmount = after discount, before order GST)
const itemPrice = (p: any): number => num(p.FinalAmount ?? p.GrandTotal ?? p.price ?? 0);
// Original price before discount (for strikethrough display)
const originalPrice = (p: any): number => num(p.OriginalAmount ?? p.GrandTotal ?? 0);

const Checkout = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<CheckoutRoute>();
  const { isDark, colors: C } = useTheme();
  const { buyNowProduct, selectedTagKeys } = route.params ?? {};
  const { cart, cartProducts, isLoading } = useCart();
  const { addresses, isLoading: addrLoading, refetch: refetchAddresses } = useAddresses();
  const { profile } = useProfile();

  const [selectedId, setSelectedId] = useState<any>(null);
  const [showAllAddresses, setShowAllAddresses] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'ONLINE' | 'COD'>('ONLINE');
  const [paymentType, setPaymentType] = useState<'CARD' | 'UPI' | 'NETBANKING'>('CARD');
  const [placing, setPlacing] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderStep, setOrderStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [shippingFee, setShippingFee] = useState(0);
  const [shippingLoading, setShippingLoading] = useState(false);
  const lastShippingKey = useRef('');

  useEffect(() => { refetchAddresses(); }, []);

  useEffect(() => {
    if (selectedId == null && addresses.length) {
      const def = addresses.find((a: any) => a.isDefault);
      const complete = [...addresses].reverse().find((a: any) => a.addressLine);
      setSelectedId((def ?? complete ?? addresses[0])?.id);
    }
  }, [addresses, selectedId]);

  // A freshly-added address (from SaveAddress, opened via "+ Add" below)
  // should become the selected one and be visible without "View more".
  useEffect(() => {
    const newId = route.params?.selectedAddressId;
    if (newId == null) return;
    setSelectedId(newId);
    setShowAllAddresses(true);
    navigation.setParams({ selectedAddressId: undefined });
  }, [route.params?.selectedAddressId]);

  const selected = useMemo(
    () => addresses.find((a: any) => a.id === selectedId),
    [addresses, selectedId]
  );

  // Resolve which products to checkout:
  //   1. buyNowProduct — single item from "Buy Now" (not from cart)
  //   2. selectedTagKeys — subset of cart items selected on the cart page
  //   3. fallback — all cart items
  const checkoutProducts: any[] = useMemo(() => {
    if (buyNowProduct) return [{ ...buyNowProduct, quantity: buyNowProduct.quantity ?? 1 }];
    if (selectedTagKeys && selectedTagKeys.length > 0) {
      return cartProducts.filter((p: any) => selectedTagKeys.includes(String(p.TAGKEY)));
    }
    return cartProducts;
  }, [buyNowProduct, selectedTagKeys, cartProducts]);

  const isBuyNow = !!buyNowProduct;

  // Full (original) amount before any discount
  const fullAmount = useMemo(
    () => checkoutProducts.reduce((s: number, p: any) => s + originalPrice(p) * (p.quantity ?? 1), 0),
    [checkoutProducts]
  );

  // Discounted subtotal (what customer actually pays for items)
  const subtotal = useMemo(
    () => checkoutProducts.reduce((s: number, p: any) => s + itemPrice(p) * (p.quantity ?? 1), 0),
    [checkoutProducts]
  );

  const discountAmount = fullAmount - subtotal;

  // Total gross weight in grams across checkout items
  const totalWeightInGrams = useMemo(
    () => checkoutProducts.reduce((s: number, p: any) => {
      const wt = num(p.GRSWT ?? p.GrsWt ?? p.grsWt ?? p.NETWT ?? 0);
      return s + wt * (p.quantity ?? 1);
    }, 0),
    [checkoutProducts]
  );

  const grandTotal = subtotal + shippingFee;

  // Recalculate shipping whenever selected address or cart weight changes
  useEffect(() => {
    const pincode = (selected as any)?.pincode;
    if (!pincode || totalWeightInGrams <= 0) { setShippingFee(0); return; }

    const key = `${pincode}:${totalWeightInGrams}`;
    if (lastShippingKey.current === key) return;
    lastShippingKey.current = key;

    setShippingLoading(true);
    console.log('[Shipping] REQUEST params:', { destinationPincode: String(pincode), weightInGrams: totalWeightInGrams });
    axiosInstance.get(SHIPPING.CALCULATE, {
      params: { destinationPincode: String(pincode), weightInGrams: totalWeightInGrams },
    }).then((res: any) => {
      console.log('[Shipping] RESPONSE status:', res.status);
      console.log('[Shipping] RESPONSE data:', JSON.stringify(res.data, null, 2));
      const d = res.data;
      const fee = num(
        d?.totalAmount ?? d?.shippingCharge ?? d?.amount ?? d?.rate ??
        d?.totalCharge ?? d?.data?.totalAmount ?? d?.data?.shippingCharge ?? 0
      );
      console.log('[Shipping] Resolved fee:', fee);
      setShippingFee(fee);
    }).catch((e: any) => {
      console.log('[Shipping] ERROR status:', e?.response?.status);
      console.log('[Shipping] ERROR response data:', JSON.stringify(e?.response?.data, null, 2));
      console.log('[Shipping] ERROR message:', e?.message);
      setShippingFee(0);
    }).finally(() => setShippingLoading(false));
  }, [selected, totalWeightInGrams]);

  const placeOrder = async () => {
    if (!selected) {
      toastError('Please select a delivery address');
      return;
    }
    if (!(selected as any).addressLine) {
      toastError('Incomplete address', 'Please edit this address and fill the full address line.');
      return;
    }
    if (checkoutProducts.length === 0) {
      toastError('No items to checkout');
      return;
    }

    const items = checkoutProducts.map((p: any, i: number) => {
      const itemId = Number(p.TAGKEY) || Number(p.tagKey) || Number(p.itemId) || 0;
      const gstPer = parseFloat(String(p.GSTPer ?? p.GSTPER ?? p.gstPer ?? '0').replace('%', '')) || 0;
      let imagePath = '';
      try {
        const imgs = JSON.parse(p.ImagePath ?? '[]');
        imagePath = Array.isArray(imgs) ? (imgs[0] ?? '') : '';
      } catch { imagePath = p.imagePath ?? ''; }

      return {
        sno: String(p.SNO ?? p.sno ?? String(i + 1)),
        itemId,
        tagNo: String(p.TAGNO ?? p.tagNo ?? ''),
        productName: String(p.ITEMNAME ?? p.productName ?? p.SUBITEMNAME ?? ''),
        quantity: Number(p.quantity ?? 1),
        price: itemPrice(p),
        grossAmount: num(p.GrossAmount ?? p.grossAmount ?? 0),
        gstPer,
        gstAmount: Number(p.gstAmount ?? p.GSTAmount ?? 0) || 0,
        netWt: num(p.NETWT ?? p.NetWt ?? p.netWt ?? 0),
        grsWt: num(p.GRSWT ?? p.GrsWt ?? p.grsWt ?? 0),
        gstType: String(p.GSTType ?? p.gstType ?? ''),
        imagePath,
      };
    });

    const addr = selected as any;
    const payload: CreateOrderPayload = {
      totalAmount: grandTotal,
      paymentMode: paymentMode === 'COD' ? 'CASH' : 'ONLINE',
      paymentStatus: 'PENDING',
      shippingPincode: String(addr.pincode ?? ''),
      address: {
        name: String(addr.name ?? ''),
        mobile: String(addr.phone ?? ''),
        addressLine1: String(addr.addressLine ?? ''),
        addressLine: String(addr.locality ?? ''),
        city: String(addr.city ?? ''),
        state: String(addr.state ?? ''),
        country: String(addr.country ?? 'India'),
        pincode: String(addr.pincode ?? ''),
        ...(addr.alternatePhone && { alternatePhone: String(addr.alternatePhone) }),
        ...(addr.landmark && { landmark: String(addr.landmark) }),
        ...(addr.isDefault != null && { isDefault: Boolean(addr.isDefault) }),
        ...(addr.gstNumber && { gstNumber: String(addr.gstNumber) }),
        ...(addr.companyName && { companyName: String(addr.companyName) }),
        ...(addr.createdTime && { createdTime: String(addr.createdTime) }),
        ...(addr.latitude && { latitude: Number(addr.latitude) }),
        ...(addr.longitude && { longitude: Number(addr.longitude) }),
      },
      items,
    };
    console.log('[Checkout] Placing order with payload:', JSON.stringify(payload, null, 2));


    try {
      setPlacing(true);
      setOrderStep(0);
      setShowOrderModal(true);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      const stepInterval = setInterval(() => {
        setOrderStep(prev => (prev < ORDER_STEPS.length - 1 ? prev + 1 : prev));
      }, 1200);
      const res: any = await createOrder(payload);
      clearInterval(stepInterval);

      const orderId = res?.orderId ?? res?.data?.orderId ?? res?.id;
      if (!orderId) {
        setShowOrderModal(false);
        fadeAnim.setValue(0);
        toastError('Order placed but no order ID returned');
        return;
      }

      setShowOrderModal(false);
      fadeAnim.setValue(0);

      if (paymentMode === 'ONLINE') {
        navigation.navigate('Payment', {
          orderId,
          paymentMode: 'ONLINE',
          paymentType,
          totalAmount: grandTotal,
        });
      } else {
        navigation.navigate('PaymentStatus', { orderId, mode: 'cod' });
      }
    } catch (e: any) {
      setShowOrderModal(false);
      fadeAnim.setValue(0);
      const errMsg =
        e?.response?.data?.message ??
        e?.response?.data?.error ??
        e?.message ??
        'Could not place order. Please try again.';
      toastError(
        'Order failed',
        typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg)
      );
    } finally {
      setPlacing(false);
    }
  };

const ORDER_STEPS = [
  { icon: '🛒', label: 'Placing your order…' },
  { icon: '✅', label: 'Order confirmed!' },
  { icon: '📦', label: 'Preparing your order…' },
  { icon: '🚀', label: 'Almost done…' },
];

  if ((isLoading && !isBuyNow) || addrLoading) {
    return (
      <View style={[styles.safe, { backgroundColor: C.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={[styles.header, { backgroundColor: C.card, borderBottomColor: C.borderColor }]}>
          <TouchableOpacity style={styles.hBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={22} color={C.title} />
          </TouchableOpacity>
          <Text style={[styles.hTitle, { color: C.title }]}>Checkout</Text>
          <View style={styles.hBtn} />
        </View>
        <Loader message="Loading checkout..." />
      </View>
    );
  }

  if (checkoutProducts.length === 0) {
    return (
      <View style={[styles.safe, { backgroundColor: C.background }]}>
        <View style={[styles.header, { backgroundColor: C.card, borderBottomColor: C.borderColor }]}>
          <TouchableOpacity style={styles.hBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={22} color={C.title} />
          </TouchableOpacity>
          <Text style={[styles.hTitle, { color: C.title }]}>Checkout</Text>
          <View style={styles.hBtn} />
        </View>
        <EmptyState
          icon="shopping-bag"
          title="Your cart is empty"
          ctaLabel="Start shopping"
          onCta={() => navigation.navigate('Products', {})}
        />
      </View>
    );
  }

return (
  <View style={[styles.safe, { backgroundColor: C.background }]}>
    <StatusBar
      barStyle={isDark ? 'light-content' : 'dark-content'}
    />

    <WebViewWarmup />

    {/* ───────────────── Order Progress Modal ───────────────── */}
    <Modal
      transparent
      visible={showOrderModal}
      animationType="none"
    >
      <Animated.View
        style={[
          styles.modalOverlay,
          { opacity: fadeAnim },
        ]}
      >
        <View
          style={[
            styles.modalCard,
            { backgroundColor: C.card },
          ]}
        >
          <Text style={styles.modalIcon}>
            {ORDER_STEPS[orderStep]?.icon}
          </Text>

          <Text
            style={[
              styles.modalLabel,
              { color: C.title },
            ]}
          >
            {ORDER_STEPS[orderStep]?.label}
          </Text>

          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={{ marginTop: 16 }}
          />
        </View>
      </Animated.View>
    </Modal>

    {/* ───────────────── Header ───────────────── */}
    <View
      style={[
        styles.header,
        {
          backgroundColor: C.card,
          borderBottomColor: C.borderColor,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.hBtn}
        onPress={() => navigation.goBack()}
      >
        <Feather
          name="arrow-left"
          size={22}
          color={C.title}
        />
      </TouchableOpacity>

      <Text
        style={[
          styles.hTitle,
          { color: C.title },
        ]}
      >
        Checkout
      </Text>

      {/* Keeps title centered */}
      <View style={styles.hBtn} />
    </View>

    {/* ───────────────── Checkout Content ───────────────── */}
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: SIZES.padding,
        paddingBottom: 24,
      }}
    >
      {/* ───────────── Delivery Address ───────────── */}
      <View style={styles.secRow}>
        <Text
          style={[
            styles.secTitle,
            { color: C.title },
          ]}
        >
          Delivery Address
        </Text>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('SaveAddress', {
              returnTo: 'Checkout',
            })
          }
        >
          <Text style={styles.link}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* No Address */}
      {addresses.length === 0 ? (
        <TouchableOpacity
          style={[
            styles.addAddr,
            {
              backgroundColor: C.card,
              borderColor: C.borderColor,
            },
          ]}
          onPress={() =>
            navigation.navigate('SaveAddress', {
              returnTo: 'Checkout',
            })
          }
        >
          <Feather
            name="plus"
            size={18}
            color={COLORS.primary}
          />

          <Text style={styles.link}>
            Add a delivery address
          </Text>
        </TouchableOpacity>
      ) : (
        (() => {
          const defaultAddr =
            addresses.find(
              (a: any) => a.isDefault
            ) ?? addresses[0];

          const otherAddresses =
            addresses.filter(
              (a: any) =>
                a.id !== defaultAddr?.id
            );

          const visibleAddresses =
            showAllAddresses
              ? addresses
              : [defaultAddr];

          return (
            <>
              {/* Address Cards */}
              {visibleAddresses.map((a: any) => (
                <TouchableOpacity
                  key={a.id}
                  style={[
                    styles.addrCard,
                    {
                      backgroundColor: C.card,
                      borderColor: C.borderColor,
                    },
                    selectedId === a.id &&
                      styles.addrCardActive,
                  ]}
                  onPress={() =>
                    setSelectedId(a.id)
                  }
                  activeOpacity={0.8}
                >
                  {/* Selection Icon */}
                  <Feather
                    name={
                      selectedId === a.id
                        ? 'check-circle'
                        : 'circle'
                    }
                    size={18}
                    color={
                      selectedId === a.id
                        ? COLORS.primary
                        : C.textLight
                    }
                  />

                  {/* Address Content */}
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Text
                        style={[
                          styles.addrName,
                          { color: C.title },
                        ]}
                        numberOfLines={1}
                      >
                        {a.name}
                        {a.addressType
                          ? ` · ${a.addressType}`
                          : ''}
                      </Text>

                      {a.isDefault && (
                        <View
                          style={styles.defaultBadge}
                        >
                          <Text
                            style={
                              styles.defaultBadgeTxt
                            }
                          >
                            Default
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text
                      style={[
                        styles.addrLine,
                        { color: C.text },
                      ]}
                    >
                      {[
                        a.addressLine,
                        a.locality,
                        a.city,
                        a.state,
                        a.pincode,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </Text>

                    {!!a.phone && (
                      <Text
                        style={[
                          styles.addrPhone,
                          { color: C.textLight },
                        ]}
                      >
                        {a.phone}
                      </Text>
                    )}
                  </View>

                  {/* Edit */}
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate(
                        'SaveAddress',
                        { id: a.id }
                      )
                    }
                    hitSlop={{
                      top: 8,
                      bottom: 8,
                      left: 8,
                      right: 8,
                    }}
                  >
                    <Feather
                      name="edit-2"
                      size={16}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}

              {/* View More / Show Less */}
              {otherAddresses.length > 0 && (
                <TouchableOpacity
                  style={styles.viewMoreBtn}
                  onPress={() =>
                    setShowAllAddresses(
                      v => !v
                    )
                  }
                >
                  <Text style={styles.link}>
                    {showAllAddresses
                      ? 'Show less'
                      : `View ${
                          otherAddresses.length
                        } more address${
                          otherAddresses.length >
                          1
                            ? 'es'
                            : ''
                        }`}
                  </Text>

                  <Feather
                    name={
                      showAllAddresses
                        ? 'chevron-up'
                        : 'chevron-down'
                    }
                    size={14}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              )}
            </>
          );
        })()
      )}

      {/* ───────────── Items ───────────── */}
      <Text
        style={[
          styles.secTitle,
          {
            marginTop: 20,
            color: C.title,
          },
        ]}
      >
        Items ({checkoutProducts.length})
        {isBuyNow ? ' · Buy Now' : ''}
      </Text>

      {checkoutProducts.map(
        (p: any, i: number) => {
          const discounted =
            itemPrice(p);

          const original =
            originalPrice(p);

          const hasDiscount =
            original > 0 &&
            original > discounted;

          return (
            <View
              key={i}
              style={[
                styles.itemRow,
                {
                  backgroundColor: C.card,
                },
              ]}
            >
              <Text
                style={[
                  styles.itemName,
                  { color: C.title },
                ]}
                numberOfLines={1}
              >
                {p.ITEMNAME ??
                  p.SUBITEMNAME}
              </Text>

              <Text
                style={[
                  styles.itemQty,
                  { color: C.textLight },
                ]}
              >
                x{p.quantity ?? 1}
              </Text>

              <View
                style={{
                  alignItems: 'flex-end',
                }}
              >
                <Text
                  style={[
                    styles.itemPrice,
                    { color: C.title },
                  ]}
                >
                  ₹
                  {discounted.toLocaleString(
                    'en-IN'
                  )}
                </Text>

                {hasDiscount && (
                  <Text
                    style={[
                      styles.itemOriginal,
                      {
                        color: C.textLight,
                      },
                    ]}
                  >
                    ₹
                    {original.toLocaleString(
                      'en-IN'
                    )}
                  </Text>
                )}
              </View>
            </View>
          );
        }
      )}

      {/* ───────────── Payment Method ───────────── */}
      <Text
        style={[
          styles.secTitle,
          {
            marginTop: 20,
            color: C.title,
          },
        ]}
      >
        Payment Method
      </Text>

      <View
        style={[
          styles.dropdownCard,
          {
            backgroundColor: C.card,
            borderColor: COLORS.primary,
          },
        ]}
      >
        {/* Payment Header */}
        <View style={styles.dropdownHeader}>
          <Feather
            name="check-circle"
            size={18}
            color={COLORS.primary}
          />

          <Text
            style={[
              styles.payLabel,
              {
                color: C.title,
                flex: 1,
              },
            ]}
          >
            Online Payment
          </Text>

          <Text
            style={[
              styles.dropdownSub,
              { color: C.textLight },
            ]}
          >
            {paymentType === 'NETBANKING'
              ? 'Net Banking'
              : paymentType}
          </Text>
        </View>

        <View
          style={[
            styles.dropdownDivider,
            {
              borderTopColor:
                C.borderColor,
            },
          ]}
        />

        {/* Payment Options */}
        {(
          [
            'CARD',
            'UPI',
            'NETBANKING',
          ] as const
        ).map((t, idx, arr) => (
          <TouchableOpacity
            key={t}
            style={[
              styles.dropdownOption,
              idx < arr.length - 1 && {
                borderBottomWidth:
                  StyleSheet.hairlineWidth,
                borderBottomColor:
                  C.borderColor,
              },
            ]}
            onPress={() =>
              setPaymentType(t)
            }
          >
            <View
              style={[
                styles.radioCircle,
                {
                  borderColor:
                    paymentType === t
                      ? COLORS.primary
                      : C.textLight,
                },
              ]}
            >
              {paymentType === t && (
                <View
                  style={styles.radioDot}
                />
              )}
            </View>

            <Text
              style={[
                styles.dropdownOptionTxt,
                { color: C.title },
              ]}
            >
              {t === 'CARD'
                ? '💳  Credit / Debit Card'
                : t === 'UPI'
                  ? '📲  UPI'
                  : '🏦  Net Banking'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>

    {/* ───────────────── Summary ───────────────── */}
    <View
      style={[
        styles.summary,
        {
          backgroundColor: C.card,
          borderTopColor: C.borderColor,
        },
      ]}
    >
      {fullAmount > 0 && (
        <View style={styles.sumRow}>
          <Text
            style={[
              styles.sumLabel,
              { color: C.text },
            ]}
          >
            Full Amount
          </Text>

          <Text
            style={[
              styles.sumAmt,
              { color: C.title },
            ]}
          >
            ₹
            {fullAmount.toLocaleString(
              'en-IN'
            )}
          </Text>
        </View>
      )}

      {discountAmount > 0 && (
        <View style={styles.sumRow}>
          <Text
            style={[
              styles.sumLabel,
              { color: C.text },
            ]}
          >
            Discount
          </Text>

          <Text style={styles.sumDiscount}>
            − ₹
            {discountAmount.toLocaleString(
              'en-IN'
            )}
          </Text>
        </View>
      )}

      <View style={styles.sumRow}>
        <Text
          style={[
            styles.sumLabel,
            { color: C.text },
          ]}
        >
          Sub Total
        </Text>

        <Text
          style={[
            styles.sumAmt,
            { color: C.title },
          ]}
        >
          ₹
          {subtotal.toLocaleString(
            'en-IN'
          )}
        </Text>
      </View>

      <View style={styles.sumRow}>
        <Text
          style={[
            styles.sumLabel,
            { color: C.text },
          ]}
        >
          Shipping
        </Text>

        {shippingLoading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
          />
        ) : (
          <Text
            style={[
              styles.sumAmt,
              { color: C.title },
            ]}
          >
            {shippingFee > 0
              ? `₹${shippingFee.toLocaleString(
                  'en-IN'
                )}`
              : 'FREE'}
          </Text>
        )}
      </View>

      {/* Total */}
      <View
        style={[
          styles.sumRow,
          styles.totalRow,
          {
            borderTopColor:
              C.borderColor,
          },
        ]}
      >
        <Text
          style={[
            styles.totalLabel,
            { color: C.title },
          ]}
        >
          Total
        </Text>

        <Text
          style={[
            styles.sumValue,
            { color: C.title },
          ]}
        >
          ₹
          {grandTotal.toLocaleString(
            'en-IN'
          )}
        </Text>
      </View>

      {/* Place Order */}
      <TouchableOpacity
        style={[
          styles.placeBtn,
          (placing ||
            shippingLoading) &&
            styles.placeBtnDisabled,
        ]}
        disabled={
          placing ||
          shippingLoading
        }
        onPress={placeOrder}
        activeOpacity={0.8}
      >
        <Text style={styles.placeTxt}>
          {placing
            ? 'Placing order…'
            : shippingLoading
              ? 'Calculating shipping…'
              : 'Pay & Place Order'}
        </Text>
      </TouchableOpacity>
    </View>
  </View>
);
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, },
  hBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  hTitle: { flex: 1, ...FONTS.h5, ...FONTS.fontSemiBold },
  secRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  secTitle: { ...FONTS.h6, ...FONTS.fontSemiBold, marginBottom: 8 },
  link: { ...FONTS.fontSm, ...FONTS.fontSemiBold, color: COLORS.primary },
  addAddr: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed' },
  addrCard: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1.5 },
  addrCardActive: { borderColor: COLORS.primary },
  addrName: { ...FONTS.fontSm, ...FONTS.fontSemiBold },
  addrLine: { ...FONTS.fontSm, marginTop: 2 },
  addrPhone: { ...FONTS.fontXs, marginTop: 2 },
  defaultBadge: { backgroundColor: COLORS.primary + '18', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  defaultBadgeTxt: { ...FONTS.fontXs, color: COLORS.primary, ...FONTS.fontSemiBold },
  viewMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, marginBottom: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, marginBottom: 8 },
  itemName: { flex: 1, ...FONTS.fontSm },
  itemQty: { ...FONTS.fontSm },
  itemPrice: { ...FONTS.fontSm, ...FONTS.fontSemiBold },
  itemOriginal: { ...FONTS.fontXs, textDecorationLine: 'line-through' },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, marginBottom: 8, borderWidth: 1.5 },
  payRowActive: { borderColor: COLORS.primary },
  payLabel: { ...FONTS.font, ...FONTS.fontMedium },
  typeRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  typeChip: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: SIZES.radius, borderWidth: 1 },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeTxt: { ...FONTS.fontSm },
  typeTxtActive: { color: COLORS.white },
  dropdownCard: { borderRadius: 12, borderWidth: 1.5, marginBottom: 8, overflow: 'hidden' },
  dropdownHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  dropdownSub: { ...FONTS.fontXs },
  dropdownDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  dropdownOption: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  dropdownOptionTxt: { ...FONTS.fontSm, ...FONTS.fontMedium },
  radioCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.primary },
  summary: { padding: SIZES.padding, borderTopWidth: 1, gap: 6 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, marginTop: 2 },
  sumLabel: { ...FONTS.fontSm },
  sumAmt: { ...FONTS.fontSm },
  sumDiscount: { ...FONTS.fontSm, ...FONTS.fontSemiBold, color: '#16a34a' },
  totalLabel: { ...FONTS.fontLg, ...FONTS.fontSemiBold },
  sumValue: { ...FONTS.h5, ...FONTS.fontBold },
  placeBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radius_lg, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  placeBtnDisabled: { opacity: 0.6 },
  placeTxt: { ...FONTS.fontLg, ...FONTS.fontSemiBold, color: COLORS.white },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: 240, borderRadius: 20, padding: 32, alignItems: 'center', elevation: 10, shadowColor: COLORS.black, shadowOpacity: 0.2, shadowRadius: 12 },
  modalIcon: { fontSize: TYPE_SCALE.displayLarge, marginBottom: 12 },
  modalLabel: { ...FONTS.fontLg, ...FONTS.fontSemiBold, textAlign: 'center' },
});

export default Checkout;
