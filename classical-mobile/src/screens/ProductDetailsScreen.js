import { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { resolveProductImage } from '../utils/imageMap';
import { apiRequest } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductModal from '../components/ProductModal';
import { CartIcon, EditIcon, TrashIcon } from '../components/Icons';

export default function ProductDetailsScreen({ route, navigation }) {
  const { product: initialProduct, onDeleteSuccess } = route.params;
  const [product, setProduct] = useState(initialProduct);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const { isSeller, token } = useAuth();
  const { add, count } = useCart();

  const imageSource = resolveProductImage(product.image || product.imageUrl);
  const priceText = product.price
    ? Number(product.price).toLocaleString('en-US')
    : '0';

  const executeDelete = async () => {
    const targetId = product.id || product._id;
    try {
      await apiRequest(`/products/${targetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (onDeleteSuccess) onDeleteSuccess(targetId);
      Alert.alert('Deleted', `"${product.name}" deleted from MongoDB.`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = () => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Delete "${product.name}"?`)) executeDelete();
      return;
    }
    Alert.alert(
      'Confirm Delete',
      `Delete "${product.name}" from MongoDB?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: executeDelete },
      ]
    );
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <View style={s.imgBox}>
        <Image source={imageSource} style={s.img} resizeMode="cover" />
        <View style={s.tagBadge}>
          <Text style={s.tagText}>
            {product.group || 'Collection'} · {product.category || 'Fashion'}
          </Text>
        </View>
      </View>

      <Text style={s.name}>{product.name}</Text>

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
              {product.stock > 0 ? `In stock: ${product.stock}` : 'Out of stock'}
            </Text>
          </View>
        )}
      </View>

      <Text style={s.descLabel}>Description</Text>
      <Text style={s.desc}>
        {product.description ||
          `${product.name} — Classic piece from L'ÉLÉGANCE (${product.group || 'Fashion'} · ${product.category || 'Collection'}).`}
      </Text>

      {isSeller ? (
        <View style={s.sellerRow}>
          <TouchableOpacity
            style={s.editBtn}
            onPress={() => setEditModalVisible(true)}
          >
            <EditIcon size={16} color={COLORS.espresso} />
            <Text style={s.editBtnText}>Edit Product</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
            <TrashIcon size={16} color={COLORS.white} />
            <Text style={s.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={s.clientActions}>
          <TouchableOpacity
            style={s.addBtn}
            onPress={() => {
              add(product);
              Alert.alert('Added to Cart', `"${product.name}" has been added.`);
            }}
            activeOpacity={0.85}
          >
            <CartIcon size={18} color={COLORS.white} />
            <Text style={s.addBtnText}>Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.goCartBtn}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={s.goCartText}>View Cart ({count})</Text>
          </TouchableOpacity>
        </View>
      )}

      <ProductModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        product={product}
        token={token}
        onProductSaved={(saved) => {
          const normalized = { ...saved, id: saved.id ?? saved._id };
          setProduct(normalized);
        }}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  imgBox: {
    position: 'relative',
    backgroundColor: COLORS.bgSand,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  img: {
    width: '100%',
    height: 310,
  },
  tagBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(26, 20, 15, 0.84)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tagText: {
    color: COLORS.bannerText,
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.espresso,
    marginTop: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  currency: {
    fontSize: 14,
    color: COLORS.warmGold,
  },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  inStockBg: {
    backgroundColor: COLORS.successSoft,
  },
  outStockBg: {
    backgroundColor: COLORS.dangerSoft,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inStockText: {
    color: COLORS.success,
  },
  outStockText: {
    color: COLORS.danger,
  },
  descLabel: {
    marginTop: 18,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  desc: {
    marginTop: 6,
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  clientActions: {
    marginTop: 24,
    gap: 10,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.espresso,
    paddingVertical: 15,
    borderRadius: 12,
    gap: 8,
  },
  addBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15.5,
  },
  goCartBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgSand,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingVertical: 13,
    borderRadius: 12,
  },
  goCartText: {
    color: COLORS.espresso,
    fontWeight: '700',
    fontSize: 14,
  },
  sellerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgSand,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  editBtnText: {
    color: COLORS.espresso,
    fontWeight: '700',
    fontSize: 14,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.danger,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  deleteBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
