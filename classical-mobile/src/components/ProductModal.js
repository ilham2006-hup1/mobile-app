import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { apiRequest } from '../config/api';
import { IMAGE_PRESETS, resolveProductImage } from '../utils/imageMap';
import { CloseIcon, SettingsIcon } from './Icons';

const GROUPS = ['Clothes', 'Shoes', 'Accessories'];
const SUB_CATEGORIES = {
  Clothes: ['Men', 'Women'],
  Shoes: ['Men', 'Women'],
  Accessories: ['Bags', 'Jewelry', 'Glasses', 'Others'],
};

export default function ProductModal({
  visible,
  onClose,
  product,
  token,
  onProductSaved,
}) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [group, setGroup] = useState('Clothes');
  const [category, setCategory] = useState('Men');
  const [image, setImage] = useState('/images/chemise-beige-man.png');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setPrice(product.price !== undefined ? String(product.price) : '');
      const g = GROUPS.includes(product.group) ? product.group : 'Clothes';
      setGroup(g);
      setCategory(product.category || SUB_CATEGORIES[g][0]);
      setImage(product.image || product.imageUrl || '/images/chemise-beige-man.png');
      setStock(product.stock !== undefined ? String(product.stock) : '10');
      setDescription(product.description || '');
    } else {
      setName('');
      setPrice('');
      setGroup('Clothes');
      setCategory('Men');
      setImage('/images/chemise-beige-man.png');
      setStock('10');
      setDescription('');
    }
    setError('');
  }, [product, visible]);

  const handleGroupSelect = (newGroup) => {
    setGroup(newGroup);
    setCategory(SUB_CATEGORIES[newGroup][0]);
  };

  const handleSubmit = async () => {
    setError('');
    if (!name.trim()) return setError('Product name is required.');
    if (!price || Number(price) < 0) return setError('Please enter a valid price.');

    const isEdit = Boolean(product && (product.id || product._id));
    const targetId = isEdit ? product.id || product._id : null;
    const endpoint = isEdit ? `/products/${targetId}` : '/products';

    const payload = {
      name: name.trim(),
      price: Number(price),
      group,
      category,
      image: image.trim() || '/images/chemise-beige-man.png',
      imageUrl: image.trim() || '/images/chemise-beige-man.png',
      stock: Number(stock || 0),
      description:
        description.trim() || `${name.trim()} - ${group} (${category})`,
    };

    setLoading(true);
    try {
      const saved = await apiRequest(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      onProductSaved(saved, isEdit);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.overlay}
      >
        <View style={s.sheet}>
          <View style={s.header}>
            <View style={s.headerTitleRow}>
              <SettingsIcon size={20} color={COLORS.espresso} />
              <Text style={s.headerTitle}>
                {product ? 'Edit Product' : 'Add Product (Seller)'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={s.closeBtn}>
              <CloseIcon size={20} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {error ? (
              <View style={s.errorBox}>
                <Text style={s.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={s.fieldBlock}>
              <Text style={s.label}>Product Name</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Classic Blazer"
                placeholderTextColor={COLORS.textMuted}
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={s.row}>
              <View style={[s.fieldBlock, { flex: 1 }]}>
                <Text style={s.label}>Price (DA)</Text>
                <TextInput
                  style={s.input}
                  placeholder="4500"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
              <View style={[s.fieldBlock, { flex: 1 }]}>
                <Text style={s.label}>Stock</Text>
                <TextInput
                  style={s.input}
                  placeholder="10"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  value={stock}
                  onChangeText={setStock}
                />
              </View>
            </View>

            <View style={s.fieldBlock}>
              <Text style={s.label}>Group</Text>
              <View style={s.pillsRow}>
                {GROUPS.map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[s.pill, group === g && s.pillActive]}
                    onPress={() => handleGroupSelect(g)}
                  >
                    <Text style={[s.pillText, group === g && s.pillTextActive]}>
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={s.fieldBlock}>
              <Text style={s.label}>Category</Text>
              <View style={s.pillsRow}>
                {SUB_CATEGORIES[group].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[s.pill, category === c && s.pillActive]}
                    onPress={() => setCategory(c)}
                  >
                    <Text style={[s.pillText, category === c && s.pillTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={s.fieldBlock}>
              <Text style={s.label}>Image (quick select or URL / path)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingVertical: 6 }}
              >
                {IMAGE_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    onPress={() => setImage(preset)}
                    style={[
                      s.presetThumbWrap,
                      image === preset && s.presetThumbSelected,
                    ]}
                  >
                    <Image
                      source={resolveProductImage(preset)}
                      style={s.presetThumb}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TextInput
                style={s.input}
                placeholder="/images/veste-noir.png"
                placeholderTextColor={COLORS.textMuted}
                value={image}
                onChangeText={setImage}
              />
            </View>

            <View style={s.fieldBlock}>
              <Text style={s.label}>Description</Text>
              <TextInput
                style={[s.input, { height: 70, textAlignVertical: 'top' }]}
                placeholder="Short description..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                value={description}
                onChangeText={setDescription}
              />
            </View>

            <TouchableOpacity
              style={[s.submitBtn, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={s.submitText}>
                  {product ? 'Save Changes' : 'Add Product'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 14, 10, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bgMain,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  closeBtn: {
    padding: 6,
    backgroundColor: COLORS.bgSand,
    borderRadius: 999,
  },
  errorBox: {
    backgroundColor: COLORS.dangerSoft,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldBlock: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textDark,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  pillActive: {
    backgroundColor: COLORS.espresso,
    borderColor: COLORS.espresso,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  pillTextActive: {
    color: COLORS.white,
  },
  presetThumbWrap: {
    width: 52,
    height: 52,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetThumbSelected: {
    borderColor: COLORS.warmGold,
  },
  presetThumb: {
    width: '100%',
    height: '100%',
  },
  submitBtn: {
    backgroundColor: COLORS.espresso,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
});
