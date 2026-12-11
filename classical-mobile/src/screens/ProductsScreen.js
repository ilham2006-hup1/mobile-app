import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { API_BASE_URL, apiRequest } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import StoreHeader from '../components/StoreHeader';
import ProductCard from '../components/ProductCard';
import AuthModal from '../components/AuthModal';
import ProductModal from '../components/ProductModal';
import { SearchIcon, CloseIcon, PlusIcon } from '../components/Icons';

const GROUPS = ['All', 'Clothes', 'Shoes', 'Accessories'];
const SUB_CATEGORIES = {
  Clothes: ['Men', 'Women'],
  Shoes: ['Men', 'Women'],
  Accessories: ['Bags', 'Jewelry', 'Glasses', 'Others'],
};

export default function ProductsScreen({ navigation }) {
  const { user, token, isSeller, isClient, logout } = useAuth();
  const { add, count } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('All');
  const [sub, setSub] = useState('All');

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await apiRequest('/products');
      const normalized = data.map((p) => ({
        ...p,
        id: p.id ?? p._id,
      }));
      setProducts(normalized);
    } catch (err) {
      setError(err.message || 'Unable to reach server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleGroup = (g) => {
    setGroup(g);
    setSub('All');
  };

  const handleAddToCart = (product) => {
    add(product);
    if (Platform.OS === 'web') return;
    Alert.alert('Cart', `"${product.name}" has been added to your cart.`);
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductModalVisible(true);
  };

  const handleOpenEditProduct = (product) => {
    setEditingProduct(product);
    setProductModalVisible(true);
  };

  const executeDelete = async (product) => {
    const targetId = product.id || product._id;
    try {
      await apiRequest(`/products/${targetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts((prev) =>
        prev.filter((p) => (p.id || p._id) !== targetId)
      );
      Alert.alert('Deleted', `"${product.name}" was deleted from MongoDB.`);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDeleteProduct = (product) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Delete "${product.name}" from MongoDB?`)) {
        executeDelete(product);
      }
      return;
    }

    Alert.alert(
      'Confirm Delete',
      `Permanently delete "${product.name}" from MongoDB?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => executeDelete(product),
        },
      ]
    );
  };

  const handleProductSaved = (savedProduct, isEdit) => {
    const normalized = {
      ...savedProduct,
      id: savedProduct.id ?? savedProduct._id,
    };

    if (isEdit) {
      setProducts((prev) =>
        prev.map((p) =>
          (p.id || p._id) === (normalized.id || normalized._id)
            ? normalized
            : p
        )
      );
    } else {
      setProducts((prev) => [normalized, ...prev]);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (group === 'All' || p.group === group) &&
      (sub === 'All' || p.category === sub)
  );

  const renderListHeader = () => (
    <View style={s.controlsWrap}>
      {/* Seller / Owner Management Banner */}
      {isSeller && (
        <View style={s.sellerBanner}>
          <View style={{ gap: 3 }}>
            <Text style={s.sellerBannerTitle}>
              🏪 Store Management Panel (Owner)
            </Text>
            <Text style={s.sellerBannerSub}>
              Add, edit, or delete products directly in MongoDB.
            </Text>
          </View>
          <TouchableOpacity
            style={s.addProductBtn}
            onPress={handleOpenAddProduct}
            activeOpacity={0.85}
          >
            <PlusIcon size={15} color={COLORS.white} />
            <Text style={s.addProductBtnText}>Add New Product</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Search Bar */}
      <View style={s.searchWrap}>
        <SearchIcon size={18} color={COLORS.textMuted} />
        <TextInput
          style={s.searchInput}
          placeholder="Search items, blazers, shoes, bags..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <CloseIcon size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Row 1: Main Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabsRow}
      >
        {GROUPS.map((g) => {
          const active = g === group;
          return (
            <TouchableOpacity
              key={g}
              style={[s.tabPill, active && s.tabPillActive]}
              onPress={() => handleGroup(g)}
            >
              <Text style={[s.tabPillText, active && s.tabPillTextActive]}>
                {g === 'All' ? 'All Items' : g}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Row 2: Dynamic Sub-categories */}
      {group !== 'All' && SUB_CATEGORIES[group] && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.subRow}
        >
          <Text style={s.subLabel}>Filter:</Text>
          {['All', ...SUB_CATEGORIES[group]].map((c) => {
            const active = c === sub;
            return (
              <TouchableOpacity
                key={c}
                style={[s.subPill, active && s.subPillActive]}
                onPress={() => setSub(c)}
              >
                <Text style={[s.subPillText, active && s.subPillTextActive]}>
                  {c === 'All' ? 'View All' : c}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Product Count */}
      {!loading && !error && (
        <View style={s.countRow}>
          <View style={s.countBadge}>
            <Text style={s.countText}>
              {filtered.length} product{filtered.length !== 1 ? 's' : ''} shown
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View style={s.screen}>
      <StoreHeader
        user={user}
        isSeller={isSeller}
        isClient={isClient}
        cartCount={count}
        onOpenAuth={() => setAuthModalVisible(true)}
        onLogout={logout}
        onOpenCart={() => navigation.navigate('Cart')}
        onOpenOrders={() => navigation.navigate('Orders')}
      />

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={COLORS.espresso} />
          <Text style={s.loadingText}>Loading collections...</Text>
        </View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.errorTitle}>Unable to connect to backend</Text>
          <Text style={s.errorSub}>
            {error}
            {'\n'}API: {API_BASE_URL}
          </Text>
          <TouchableOpacity
            style={s.retryBtn}
            onPress={() => fetchProducts(false)}
          >
            <Text style={s.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id || item._id)}
          numColumns={2}
          columnWrapperStyle={s.gridRow}
          contentContainerStyle={s.listContent}
          ListHeaderComponent={renderListHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchProducts(true)}
              tintColor={COLORS.espresso}
            />
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              isSeller={isSeller}
              onPress={() =>
                navigation.navigate('ProductDetails', {
                  product: item,
                  onDeleteSuccess: (deletedId) =>
                    setProducts((prev) =>
                      prev.filter((p) => (p.id || p._id) !== deletedId)
                    ),
                })
              }
              onAddToCart={handleAddToCart}
              onEdit={handleOpenEditProduct}
              onDelete={handleDeleteProduct}
            />
          )}
          ListEmptyComponent={
            <View style={s.emptyBox}>
              <SearchIcon size={34} color={COLORS.textMuted} />
              <Text style={s.emptyTitle}>No items found</Text>
              <Text style={s.emptySub}>
                Try another keyword or reset the filters.
              </Text>
              <TouchableOpacity
                style={s.resetBtn}
                onPress={() => {
                  setSearch('');
                  setGroup('All');
                  setSub('All');
                }}
              >
                <Text style={s.resetBtnText}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <AuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
      />

      <ProductModal
        visible={productModalVisible}
        onClose={() => setProductModalVisible(false)}
        product={editingProduct}
        token={token}
        onProductSaved={handleProductSaved}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
  },
  listContent: {
    padding: 12,
    paddingBottom: 32,
  },
  gridRow: {
    gap: 10,
    marginBottom: 10,
  },
  controlsWrap: {
    gap: 10,
    marginBottom: 12,
  },
  sellerBanner: {
    backgroundColor: COLORS.warmGoldSoft,
    borderWidth: 1,
    borderColor: COLORS.warmGold,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  sellerBannerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  sellerBannerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  addProductBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.espresso,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 6,
  },
  addProductBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textDark,
    padding: 0,
  },
  tabsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  tabPillActive: {
    backgroundColor: COLORS.espresso,
    borderColor: COLORS.espresso,
  },
  tabPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  tabPillTextActive: {
    color: COLORS.white,
  },
  subRow: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  subPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.bgSand,
  },
  subPillActive: {
    backgroundColor: COLORS.warmGold,
  },
  subPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  subPillTextActive: {
    color: COLORS.white,
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  countBadge: {
    backgroundColor: COLORS.bgSand,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textMuted,
    fontSize: 13.5,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.danger,
    marginBottom: 6,
  },
  errorSub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 6,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  resetBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
