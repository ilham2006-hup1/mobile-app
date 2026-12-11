import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { resolveProductImage } from '../utils/imageMap';
import { CartIcon, EditIcon, TrashIcon } from './Icons';

export default function ProductCard({
  product,
  isSeller,
  onPress,
  onAddToCart,
  onEdit,
  onDelete,
}) {
  const imageSource = resolveProductImage(product.image || product.imageUrl);
  const priceText = product.price
    ? Number(product.price).toLocaleString('en-US')
    : '0';

  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.9}>
      <View style={s.imageWrap}>
        <Image source={imageSource} style={s.img} resizeMode="cover" />
        <View style={s.tagBadge}>
          <Text style={s.tagText} numberOfLines={1}>
            {product.group || 'Collection'} · {product.category || 'Fashion'}
          </Text>
        </View>
      </View>

      <View style={s.body}>
        <Text style={s.title} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={s.priceRow}>
          <Text style={s.price}>
            {priceText} <Text style={s.currency}>DA</Text>
          </Text>
          {product.stock !== undefined && (
            <View
              style={[
                s.stockBadge,
                product.stock > 0 ? s.inStockBg : s.outStockBg,
              ]}
            >
              <Text
                style={[
                  s.stockText,
                  product.stock > 0 ? s.inStockText : s.outStockText,
                ]}
              >
                {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of stock'}
              </Text>
            </View>
          )}
        </View>

        {/* Strict role-based actions */}
        {isSeller ? (
          <View style={s.sellerActions}>
            <TouchableOpacity
              style={s.editBtn}
              onPress={() => onEdit(product)}
              activeOpacity={0.8}
            >
              <EditIcon size={13} color={COLORS.espresso} />
              <Text style={s.editBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.deleteBtn}
              onPress={() => onDelete(product)}
              activeOpacity={0.8}
            >
              <TrashIcon size={13} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={s.addBtn}
            onPress={() => onAddToCart(product)}
            activeOpacity={0.85}
          >
            <CartIcon size={15} color={COLORS.white} />
            <Text style={s.addBtnText}>Add to Cart</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    shadowColor: COLORS.espresso,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  imageWrap: {
    position: 'relative',
    backgroundColor: COLORS.bgSand,
    height: 165,
  },
  img: {
    width: '100%',
    height: '100%',
  },
  tagBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(26, 20, 15, 0.78)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    maxWidth: '88%',
  },
  tagText: {
    color: COLORS.bannerText,
    fontSize: 10,
    fontWeight: '600',
  },
  body: {
    padding: 11,
    flex: 1,
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textDark,
    minHeight: 34,
    lineHeight: 17,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 4,
  },
  price: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  currency: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.warmGold,
  },
  stockBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  inStockBg: {
    backgroundColor: COLORS.successSoft,
  },
  outStockBg: {
    backgroundColor: COLORS.dangerSoft,
  },
  stockText: {
    fontSize: 10,
    fontWeight: '600',
  },
  inStockText: {
    color: COLORS.success,
  },
  outStockText: {
    color: COLORS.danger,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.espresso,
    paddingVertical: 9,
    borderRadius: 9,
    gap: 6,
  },
  addBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  sellerActions: {
    flexDirection: 'row',
    gap: 6,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgSand,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingVertical: 8,
    borderRadius: 9,
    gap: 5,
  },
  editBtnText: {
    color: COLORS.espresso,
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.dangerSoft,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },
});
