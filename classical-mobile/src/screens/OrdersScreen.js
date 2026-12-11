import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StyleSheet,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { apiRequest } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { BagIcon } from '../components/Icons';

// Keep backend Mongoose enum values while displaying English labels
const STATUS_OPTIONS = [
  { value: 'En attente', label: 'Pending' },
  { value: 'Validée', label: 'Confirmed' },
  { value: 'Livrée', label: 'Delivered' },
  { value: 'Annulée', label: 'Cancelled' },
];

const getStatusLabel = (status) => {
  const match = STATUS_OPTIONS.find((opt) => opt.value === status);
  return match ? match.label : status;
};

const getStatusColors = (status) => {
  switch (status) {
    case 'Validée':
      return { bg: COLORS.infoSoft, text: COLORS.info };
    case 'Livrée':
      return { bg: COLORS.successSoft, text: COLORS.success };
    case 'Annulée':
      return { bg: COLORS.dangerSoft, text: COLORS.danger };
    default:
      return { bg: COLORS.warningSoft, text: COLORS.warning };
  }
};

export default function OrdersScreen() {
  const { token, isSeller } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(
    async (isRefresh = false) => {
      if (!token) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');

      const endpoint = isSeller ? '/orders' : '/orders/my-orders';
      try {
        const data = await apiRequest(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(data);
      } catch (err) {
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, isSeller]
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <View style={s.container}>
      <View style={s.headerBox}>
        <BagIcon size={18} color={COLORS.espresso} />
        <Text style={s.headerTitle}>
          {isSeller
            ? '📦 Customer Orders (Seller)'
            : '📋 My Orders & Requests'}
        </Text>
      </View>

      {error ? (
        <View style={s.errorBox}>
          <Text style={s.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={COLORS.espresso} />
          <Text style={s.loadingText}>Loading from MongoDB...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchOrders(true)}
              tintColor={COLORS.espresso}
            />
          }
          contentContainerStyle={{ paddingBottom: 28 }}
          ListEmptyComponent={
            <View style={s.emptyBox}>
              <BagIcon size={40} color={COLORS.warmGold} />
              <Text style={s.emptyText}>
                {isSeller
                  ? 'No customer orders yet.'
                  : "You haven't placed any orders yet."}
              </Text>
            </View>
          }
          renderItem={({ item: ord }) => {
            const st = getStatusColors(ord.status);
            return (
              <View style={s.card}>
                <View style={s.cardHeader}>
                  <View>
                    <Text style={s.orderId}>
                      Order #{ord._id.slice(-6).toUpperCase()}
                    </Text>
                    <Text style={s.orderDate}>
                      {new Date(ord.createdAt).toLocaleDateString('en-US', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: st.bg }]}>
                    <Text style={[s.statusText, { color: st.text }]}>
                      {getStatusLabel(ord.status)}
                    </Text>
                  </View>
                </View>

                {isSeller && (
                  <View style={s.clientInfo}>
                    <Text style={s.clientText}>
                      Client:{' '}
                      <Text style={{ fontWeight: '700' }}>
                        {ord.clientName}
                      </Text>{' '}
                      ({ord.clientEmail})
                    </Text>
                  </View>
                )}

                <View style={s.itemsList}>
                  {ord.items &&
                    ord.items.map((it, idx) => (
                      <View key={idx} style={s.itemRow}>
                        <Text style={s.itemName}>
                          {it.quantity}x {it.name}
                        </Text>
                        <Text style={s.itemPrice}>
                          {(it.price * it.quantity).toLocaleString('en-US')} DA
                        </Text>
                      </View>
                    ))}
                </View>

                <View style={s.footer}>
                  <Text style={s.totalLabel}>Total:</Text>
                  <Text style={s.totalValue}>
                    {Number(ord.total || 0).toLocaleString('en-US')} DA
                  </Text>
                </View>

                {isSeller && (
                  <View style={s.statusActions}>
                    <Text style={s.statusActionTitle}>Update status:</Text>
                    <View style={s.statusPills}>
                      {STATUS_OPTIONS.map((opt) => {
                        const active = ord.status === opt.value;
                        return (
                          <TouchableOpacity
                            key={opt.value}
                            style={[
                              s.statusOptBtn,
                              active && s.statusOptActive,
                            ]}
                            onPress={() => handleUpdateStatus(ord._id, opt.value)}
                          >
                            <Text
                              style={[
                                s.statusOptText,
                                active && s.statusOptTextActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
    padding: 14,
  },
  headerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  errorBox: {
    backgroundColor: COLORS.dangerSoft,
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 50,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  orderDate: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  clientInfo: {
    backgroundColor: COLORS.bgSand,
    padding: 8,
    borderRadius: 8,
  },
  clientText: {
    fontSize: 12.5,
    color: COLORS.textDark,
  },
  itemsList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingVertical: 8,
    gap: 5,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 13,
    color: COLORS.textDark,
    flex: 1,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  statusActions: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 6,
  },
  statusActionTitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  statusPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusOptBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.bgSand,
  },
  statusOptActive: {
    backgroundColor: COLORS.espresso,
  },
  statusOptText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  statusOptTextActive: {
    color: COLORS.white,
  },
});
