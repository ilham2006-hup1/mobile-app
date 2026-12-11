import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { apiRequest } from '../config/api';
import { resolveProductImage } from '../utils/imageMap';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AuthModal from '../components/AuthModal';
import {
  BagIcon,
  CartIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from '../components/Icons';

export default function CartScreen({ navigation }) {
  const { user, token } = useAuth();
  const {
    items,
    remove,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    total,
    count,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [authVisible, setAuthVisible] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in with a client account to submit your order.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => setAuthVisible(true) },
        ]
      );
      return;
    }

    if (user.role === 'seller' || user.role === 'admin') {
      Alert.alert(
        'Seller Account',
        'You are signed in as a Store Owner / Seller. Only clients can place purchase orders.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/orders', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: String(i.id || i._id),
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image || i.imageUrl,
          })),
          total,
          clientName: user.name,
          clientEmail: user.email,
        }),
      });

      clearCart();
      Alert.alert(
        '🎉 Order Placed!',
        `Client: ${user.name}\nTotal: ${total.toLocaleString('en-US')} DA\nStatus: Pending confirmation by the store owner.`,
        [
          {
            text: 'View My Orders',
            onPress: () => navigation.navigate('Orders'),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to submit order');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <View style={s.emptyScreen}>
        <BagIcon size={46} color={COLORS.warmGold} />
        <Text style={s.emptyTitle}>Your cart is empty</Text>
        <Text style={s.emptySub}>
          Add items from the store to place your order.
        </Text>
        <TouchableOpacity
          style={s.backShopBtn}
          onPress={() => navigation.navigate('Products')}
        >
          <Text style={s.backShopText}>Browse Collection</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <View style={s.cartTopBar}>
        <View style={s.cartTitleRow}>
          <CartIcon size={20} color={COLORS.espresso} />
          <Text style={s.cartTitle}>My Shopping Cart</Text>
        </View>
        <View style={s.countPill}>
          <Text style={s.countPillText}>
            {count} item{count !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id || i._id)}
        contentContainerStyle={{ paddingBottom: 16 }}
        renderItem={({ item }) => {
          const itemId = item.id || item._id;
          return (
            <View style={s.itemCard}>
              <Image
                source={resolveProductImage(item.image || item.imageUrl)}
                style={s.itemImg}
                resizeMode="cover"
              />
              <View style={s.itemDetails}>
                <Text style={s.itemName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={s.itemPrice}>
                  {(item.price * item.quantity).toLocaleString('en-US')}{' '}
                  <Text style={{ fontSize: 11, color: COLORS.warmGold }}>DA</Text>
                </Text>

                <View style={s.controlsRow}>
                  <View style={s.qtyBox}>
                    <TouchableOpacity
                      style={s.qtyBtn}
                      onPress={() => decreaseQuantity(itemId)}
                    >
                      <MinusIcon size={13} color={COLORS.espresso} />
                    </TouchableOpacity>
                    <Text style={s.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={s.qtyBtn}
                      onPress={() => increaseQuantity(itemId)}
                    >
                      <PlusIcon size={13} color={COLORS.espresso} />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={s.trashBtn}
                    onPress={() => remove(itemId)}
                  >
                    <TrashIcon size={15} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />

      <View style={s.summaryCard}>
        <View style={s.summaryRow}>
          <Text style={s.summaryLabel}>Subtotal</Text>
          <Text style={s.summaryVal}>{total.toLocaleString('en-US')} DA</Text>
        </View>
        <View style={s.summaryRow}>
          <Text style={s.summaryLabel}>Delivery (58 Wilayas)</Text>
          <Text style={s.shippingVal}>Cash on delivery</Text>
        </View>
        <View style={s.divider} />
        <View style={s.summaryRow}>
          <Text style={s.totalLabel}>Order Total</Text>
          <Text style={s.totalAmount}>{total.toLocaleString('en-US')} DA</Text>
        </View>

        <TouchableOpacity
          style={[s.checkoutBtn, submitting && { opacity: 0.7 }]}
          onPress={handleCheckout}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={s.checkoutText}>
              {user
                ? user.role === 'client'
                  ? `Place Order (${user.name})`
                  : 'Client Account Required'
                : 'Sign In to Checkout'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={s.clearBtn} onPress={clearCart}>
          <TrashIcon size={14} color={COLORS.danger} />
          <Text style={s.clearText}>Clear Cart</Text>
        </TouchableOpacity>
      </View>

      <AuthModal
        visible={authVisible}
        onClose={() => setAuthVisible(false)}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
    padding: 14,
  },
  cartTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  countPill: {
    backgroundColor: COLORS.bgSand,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 10,
    marginBottom: 10,
    gap: 12,
  },
  itemImg: {
    width: 78,
    height: 78,
    borderRadius: 9,
    backgroundColor: COLORS.bgSand,
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  itemPrice: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSand,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
    gap: 10,
  },
  qtyBtn: {
    padding: 6,
  },
  qtyText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  trashBtn: {
    padding: 7,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: 8,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  summaryVal: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  shippingVal: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.success,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  checkoutBtn: {
    backgroundColor: COLORS.espresso,
    paddingVertical: 14,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 4,
  },
  checkoutText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  clearText: {
    color: COLORS.danger,
    fontSize: 12.5,
    fontWeight: '600',
  },
  emptyScreen: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  emptySub: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  backShopBtn: {
    marginTop: 8,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
  },
  backShopText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
});
