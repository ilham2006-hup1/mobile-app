import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { BRAND_LOGO } from '../utils/imageMap';
import { CartIcon, UserIcon, BagIcon, LogOutIcon } from './Icons';

export default function StoreHeader({
  user,
  isSeller,
  isClient,
  cartCount,
  onOpenAuth,
  onLogout,
  onOpenCart,
  onOpenOrders,
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.wrapper, { paddingTop: insets.top, backgroundColor: COLORS.bannerBg }]}>
      {/* Top Announcement Banner */}
      <View style={s.topBanner}>
        <Text style={s.topBannerText} numberOfLines={1}>
          {isSeller
            ? '⚙️ STORE OWNER PANEL • CATALOG & CUSTOMER ORDERS'
            : '✦ NEW COLLECTION 2026 • 58 WILAYAS DELIVERY ✦'}
        </Text>
      </View>

      {/* Main Header */}
      <View style={s.header}>
        <View style={s.brandRow}>
          <View style={s.brandLeft}>
            <View style={s.logoCircle}>
              <Image source={BRAND_LOGO} style={s.logoImg} resizeMode="contain" />
            </View>
            <View>
              <Text style={s.brandTitle}>L&apos;ÉLÉGANCE</Text>
              <Text style={s.tagline} numberOfLines={1}>
                {isSeller
                  ? 'Store Admin & Management'
                  : 'Timeless fashion for men & women'}
              </Text>
            </View>
          </View>

          {/* Cart button (visible for client or guest only) */}
          {!isSeller && (
            <TouchableOpacity style={s.cartBtn} onPress={onOpenCart} activeOpacity={0.85}>
              <View style={s.cartIconWrap}>
                <CartIcon size={20} color={COLORS.textLight} />
                {cartCount > 0 && (
                  <View style={s.cartBadge}>
                    <Text style={s.cartBadgeText}>{cartCount}</Text>
                  </View>
                )}
              </View>
              <Text style={s.cartLabel}>Cart</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* User / Role Actions */}
        <View style={s.actionsRow}>
          {isSeller && (
            <>
              <TouchableOpacity style={[s.ordersBtn, s.ordersSeller]} onPress={onOpenOrders}>
                <BagIcon size={14} color={COLORS.espresso} />
                <Text style={s.ordersSellerText}>Client Orders</Text>
              </TouchableOpacity>

              <View style={s.userCluster}>
                <View style={[s.roleTag, s.roleTagSeller]}>
                  <Text style={s.roleTagSellerText}>🏪 {user.name}</Text>
                </View>
                <TouchableOpacity style={s.logoutBtn} onPress={onLogout} hitSlop={8}>
                  <LogOutIcon size={14} color={COLORS.bannerText} />
                  <Text style={s.logoutText}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {isClient && (
            <>
              <TouchableOpacity style={[s.ordersBtn, s.ordersClient]} onPress={onOpenOrders}>
                <BagIcon size={14} color={COLORS.textLight} />
                <Text style={s.ordersClientText}>My Orders</Text>
              </TouchableOpacity>

              <View style={s.userCluster}>
                <View style={s.roleTag}>
                  <Text style={s.roleTagText}>👤 {user.name}</Text>
                </View>
                <TouchableOpacity style={s.logoutBtn} onPress={onLogout} hitSlop={8}>
                  <LogOutIcon size={14} color={COLORS.bannerText} />
                  <Text style={s.logoutText}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {!user && (
            <TouchableOpacity style={s.loginBtn} onPress={onOpenAuth} activeOpacity={0.85}>
              <UserIcon size={15} color={COLORS.espresso} />
              <Text style={s.loginBtnText}>Sign In / Sign Up</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  topBanner: {
    backgroundColor: COLORS.bannerBg,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  topBannerText: {
    color: COLORS.bannerText,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  header: {
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.bgMain,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  logoImg: {
    width: 32,
    height: 32,
  },
  brandTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  tagline: {
    color: '#cbbba8',
    fontSize: 11,
    marginTop: 1,
  },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 7,
  },
  cartIconWrap: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: COLORS.warmGold,
    borderRadius: 999,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  cartLabel: {
    color: COLORS.textLight,
    fontSize: 12,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bannerText,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    gap: 7,
  },
  loginBtnText: {
    color: COLORS.espresso,
    fontSize: 12,
    fontWeight: '700',
  },
  ordersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  ordersSeller: {
    backgroundColor: COLORS.warmGold,
  },
  ordersSellerText: {
    color: COLORS.espresso,
    fontSize: 12,
    fontWeight: '700',
  },
  ordersClient: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  ordersClientText: {
    color: COLORS.textLight,
    fontSize: 12,
    fontWeight: '600',
  },
  userCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleTag: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  roleTagText: {
    color: COLORS.textLight,
    fontSize: 11,
    fontWeight: '600',
  },
  roleTagSeller: {
    backgroundColor: COLORS.warmGoldSoft,
  },
  roleTagSellerText: {
    color: COLORS.espresso,
    fontSize: 11,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  logoutText: {
    color: COLORS.bannerText,
    fontSize: 11,
    fontWeight: '600',
  },
});
