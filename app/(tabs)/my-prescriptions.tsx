import { useState, useCallback } from "react";
import {
  FlatList,
  Text,
  View,
  Pressable,
  Alert,
  Platform,
  StyleSheet,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  getAllPrescriptions,
  deletePrescription,
  updatePrescription,
  getDaysUntilRefill,
  isCashPriceBetterThanCopay,
  type Prescription,
} from "@/lib/prescription-store";
import {
  scheduleAllRefillReminders,
  comparePricesForPrescription,
  generateNotificationMessage,
  type PriceComparisonResult,
} from "@/lib/refill-reminder-service";

export default function MyPrescriptionsScreen() {
  const colors = useColors();
  const router = useRouter();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editingRx, setEditingRx] = useState<Prescription | null>(null);
  const [editCopay, setEditCopay] = useState("");
  const [editFillDate, setEditFillDate] = useState("");
  const [editDaysSupply, setEditDaysSupply] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [previewNotification, setPreviewNotification] = useState<{
    title: string;
    body: string;
  } | null>(null);

  const loadPrescriptions = useCallback(async () => {
    const data = await getAllPrescriptions();
    setPrescriptions(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPrescriptions();
    }, [loadPrescriptions])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPrescriptions();
    // Reschedule reminders on refresh
    await scheduleAllRefillReminders();
    setRefreshing(false);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      "Delete Prescription",
      `Are you sure you want to remove ${name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deletePrescription(id);
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            await loadPrescriptions();
            await scheduleAllRefillReminders();
          },
        },
      ]
    );
  };

  const handleEdit = (rx: Prescription) => {
    setEditingRx(rx);
    setEditCopay(rx.copay !== null ? rx.copay.toString() : "");
    setEditFillDate(rx.fillDate || "");
    setEditDaysSupply(rx.daysSupply > 0 ? rx.daysSupply.toString() : "");
    setEditQuantity(rx.quantity > 0 ? rx.quantity.toString() : "");
  };

  const handleSaveEdit = async () => {
    if (!editingRx) return;

    const copay = editCopay ? parseFloat(editCopay) : null;
    const daysSupply = editDaysSupply ? parseInt(editDaysSupply, 10) : editingRx.daysSupply;
    const quantity = editQuantity ? parseInt(editQuantity, 10) : editingRx.quantity;
    const fillDate = editFillDate || editingRx.fillDate;

    // Calculate refill date
    let refillDate = editingRx.refillDate;
    if (fillDate && daysSupply > 0) {
      const fill = new Date(fillDate);
      fill.setDate(fill.getDate() + daysSupply);
      refillDate = fill.toISOString().split("T")[0];
    }

    await updatePrescription(editingRx.id, {
      copay,
      daysSupply,
      quantity,
      fillDate,
      refillDate,
    } as any);

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    setEditingRx(null);
    await loadPrescriptions();
    // Reschedule reminders with updated copay
    await scheduleAllRefillReminders();
  };

  const handlePreviewNotification = (rx: Prescription) => {
    const comparison = comparePricesForPrescription(rx);
    const message = generateNotificationMessage(rx, comparison);
    setPreviewNotification(message);
  };

  const handleScanNew = () => {
    router.push("/(tabs)/pill-scanner" as any);
  };

  const getRefillStatus = (prescription: Prescription) => {
    const days = getDaysUntilRefill(prescription);
    if (days === null) return { label: "No refill date", color: colors.muted, urgent: false };
    if (days < 0) return { label: `Overdue by ${Math.abs(days)} days`, color: colors.error, urgent: true };
    if (days <= 2) return { label: `Refill in ${days} day${days !== 1 ? "s" : ""}`, color: colors.error, urgent: true };
    if (days <= 7) return { label: `Refill in ${days} days`, color: colors.warning, urgent: false };
    return { label: `Refill in ${days} days`, color: colors.success, urgent: false };
  };

  const renderPrescription = ({ item }: { item: Prescription }) => {
    const refillStatus = getRefillStatus(item);
    const cashBetter = isCashPriceBetterThanCopay(item);

    return (
      <Pressable
        onPress={() => handleEdit(item)}
        style={({ pressed }) => [{ opacity: pressed ? 0.95 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }]}
      >
        <View style={[styles.prescriptionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Urgent refill indicator */}
          {refillStatus.urgent && (
            <View style={[styles.urgentBanner, { backgroundColor: `${colors.error}12` }]}>
              <IconSymbol name="exclamationmark.triangle.fill" size={14} color={colors.error} />
              <Text style={[styles.urgentText, { color: colors.error }]}>{refillStatus.label}</Text>
            </View>
          )}

          <View style={styles.cardContent}>
            {/* Medication icon and info */}
            <View style={styles.cardHeader}>
              <View style={[styles.pillIcon, { backgroundColor: `${colors.primary}15` }]}>
                <IconSymbol name="pill.fill" size={24} color={colors.primary} />
              </View>
              <View style={styles.medDetails}>
                <Text className="text-base font-bold text-foreground" numberOfLines={1}>
                  {item.medicationName}
                </Text>
                <Text className="text-sm text-muted">{item.dosage}</Text>
                {item.directions && (
                  <Text className="text-xs text-muted mt-1" numberOfLines={1}>
                    {item.directions}
                  </Text>
                )}
              </View>
              <View style={styles.actionButtons}>
                <Pressable
                  onPress={() => handlePreviewNotification(item)}
                  style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.5 : 1 }]}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <IconSymbol name="bell.fill" size={16} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => handleDelete(item.id, item.medicationName)}
                  style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.5 : 1 }]}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <IconSymbol name="trash.fill" size={16} color={colors.error} />
                </Pressable>
              </View>
            </View>

            {/* Info chips */}
            <View style={styles.chipRow}>
              {!refillStatus.urgent && (
                <View style={[styles.chip, { backgroundColor: `${refillStatus.color}15` }]}>
                  <IconSymbol name="clock.fill" size={12} color={refillStatus.color} />
                  <Text style={[styles.chipText, { color: refillStatus.color }]}>
                    {refillStatus.label}
                  </Text>
                </View>
              )}

              {item.quantity > 0 && (
                <View style={[styles.chip, { backgroundColor: `${colors.muted}15` }]}>
                  <Text style={[styles.chipText, { color: colors.muted }]}>
                    Qty: {item.quantity}
                  </Text>
                </View>
              )}

              {item.refillsRemaining !== null && (
                <View style={[styles.chip, { backgroundColor: `${colors.muted}15` }]}>
                  <Text style={[styles.chipText, { color: colors.muted }]}>
                    {item.refillsRemaining} refills left
                  </Text>
                </View>
              )}

              {item.copay !== null && (
                <View style={[styles.chip, { backgroundColor: `${colors.primary}15` }]}>
                  <Text style={[styles.chipText, { color: colors.primary }]}>
                    Copay: ${item.copay.toFixed(2)}
                  </Text>
                </View>
              )}
            </View>

            {/* Price comparison if available */}
            {cashBetter !== null && (
              <View style={[styles.priceRow, { borderTopColor: colors.border }]}>
                {cashBetter ? (
                  <>
                    <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                    <Text style={[styles.priceText, { color: colors.success }]}>
                      Cash price ${item.lowestPrice?.toFixed(2)} beats your ${item.copay?.toFixed(2)} copay!
                    </Text>
                  </>
                ) : (
                  <>
                    <IconSymbol name="info.circle.fill" size={16} color={colors.muted} />
                    <Text style={[styles.priceText, { color: colors.muted }]}>
                      Your ${item.copay?.toFixed(2)} copay is the best price
                    </Text>
                  </>
                )}
              </View>
            )}

            {/* No copay set hint */}
            {item.copay === null && (
              <View style={[styles.priceRow, { borderTopColor: colors.border }]}>
                <IconSymbol name="pencil" size={14} color={colors.primary} />
                <Text style={[styles.priceText, { color: colors.primary }]}>
                  Tap to add copay for smart price alerts
                </Text>
              </View>
            )}

            {/* Pharmacy info */}
            {item.pharmacyName && (
              <View style={[styles.pharmacyRow, { borderTopColor: colors.border }]}>
                <IconSymbol name="location.fill" size={14} color={colors.muted} />
                <Text className="text-xs text-muted ml-2 flex-1" numberOfLines={1}>
                  {item.pharmacyName}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  const activePrescriptions = prescriptions.filter((p) => p.isActive);
  const inactivePrescriptions = prescriptions.filter((p) => !p.isActive);

  return (
    <ScreenContainer className="p-0">
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.push("/" as any)}
          style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground">My Prescriptions</Text>
        <Pressable
          onPress={handleScanNew}
          style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="plus.circle.fill" size={28} color={colors.primary} />
        </Pressable>
      </View>

      {prescriptions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: `${colors.primary}10` }]}>
            <IconSymbol name="pill.fill" size={48} color={colors.primary} />
          </View>
          <Text className="text-lg font-semibold text-foreground mt-6">No Prescriptions Yet</Text>
          <Text className="text-sm text-muted text-center mt-2 px-8">
            Scan a pill bottle to automatically add your prescriptions and track refill dates
          </Text>
          <Pressable
            onPress={handleScanNew}
            style={({ pressed }) => [
              styles.scanButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <IconSymbol name="camera.fill" size={20} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>Scan Pill Bottle</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={[...activePrescriptions, ...inactivePrescriptions]}
          keyExtractor={(item) => item.id}
          renderItem={renderPrescription}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
          }
          ListHeaderComponent={
            activePrescriptions.length > 0 ? (
              <View style={styles.sectionHeader}>
                <Text className="text-sm font-semibold text-muted uppercase tracking-wider">
                  Active Prescriptions ({activePrescriptions.length})
                </Text>
              </View>
            ) : null
          }
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}

      {/* Edit Prescription Modal */}
      <Modal
        visible={editingRx !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingRx(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setEditingRx(null)} />
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            {/* Handle bar */}
            <View style={styles.handleBar}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Modal header */}
              <View style={styles.modalHeader}>
                <Text className="text-xl font-bold text-foreground">
                  Edit {editingRx?.medicationName}
                </Text>
                <Text className="text-sm text-muted mt-1">
                  {editingRx?.dosage}
                </Text>
              </View>

              {/* Copay field - PROMINENT */}
              <View style={styles.fieldGroup}>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Your Copay Amount
                </Text>
                <Text className="text-xs text-muted mb-3">
                  Enter your insurance copay so we can compare it against cash and discount prices
                </Text>
                <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                  <Text style={[styles.inputPrefix, { color: colors.primary }]}>$</Text>
                  <TextInput
                    value={editCopay}
                    onChangeText={setEditCopay}
                    placeholder="0.00"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                    style={[styles.input, { color: colors.foreground }]}
                    returnKeyType="done"
                  />
                </View>
              </View>

              {/* Fill Date */}
              <View style={styles.fieldGroup}>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Last Fill Date
                </Text>
                <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                  <IconSymbol name="calendar" size={18} color={colors.muted} />
                  <TextInput
                    value={editFillDate}
                    onChangeText={setEditFillDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.muted}
                    style={[styles.input, { color: colors.foreground }]}
                    returnKeyType="done"
                  />
                </View>
              </View>

              {/* Days Supply */}
              <View style={styles.fieldGroup}>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Days Supply
                </Text>
                <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                  <IconSymbol name="clock.fill" size={18} color={colors.muted} />
                  <TextInput
                    value={editDaysSupply}
                    onChangeText={setEditDaysSupply}
                    placeholder="30"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    style={[styles.input, { color: colors.foreground }]}
                    returnKeyType="done"
                  />
                  <Text style={{ color: colors.muted, fontSize: 14 }}>days</Text>
                </View>
              </View>

              {/* Quantity */}
              <View style={styles.fieldGroup}>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Quantity
                </Text>
                <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                  <IconSymbol name="pill.fill" size={18} color={colors.muted} />
                  <TextInput
                    value={editQuantity}
                    onChangeText={setEditQuantity}
                    placeholder="30"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    style={[styles.input, { color: colors.foreground }]}
                    returnKeyType="done"
                  />
                  <Text style={{ color: colors.muted, fontSize: 14 }}>tablets</Text>
                </View>
              </View>

              {/* Notification Preview */}
              {editingRx && (
                <View style={[styles.previewBox, { backgroundColor: `${colors.primary}08`, borderColor: `${colors.primary}30` }]}>
                  <View style={styles.previewHeader}>
                    <IconSymbol name="bell.fill" size={16} color={colors.primary} />
                    <Text className="text-sm font-semibold text-primary ml-2">
                      Notification Preview
                    </Text>
                  </View>
                  <Text className="text-xs text-muted mt-2">
                    You'll receive a notification like this 2 days before your refill is due:
                  </Text>
                  <View style={[styles.notifPreview, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text className="text-sm font-semibold text-foreground">
                      {generateNotificationMessage(
                        { ...editingRx, copay: editCopay ? parseFloat(editCopay) : null },
                        comparePricesForPrescription({ ...editingRx, copay: editCopay ? parseFloat(editCopay) : null })
                      ).title}
                    </Text>
                    <Text className="text-xs text-muted mt-1" numberOfLines={4}>
                      {generateNotificationMessage(
                        { ...editingRx, copay: editCopay ? parseFloat(editCopay) : null },
                        comparePricesForPrescription({ ...editingRx, copay: editCopay ? parseFloat(editCopay) : null })
                      ).body}
                    </Text>
                  </View>
                </View>
              )}

              {/* Save Button */}
              <Pressable
                onPress={handleSaveEdit}
                style={({ pressed }) => [
                  styles.saveButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </Pressable>

              <Pressable
                onPress={() => setEditingRx(null)}
                style={({ pressed }) => [
                  styles.cancelButton,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <Text style={[styles.cancelButtonText, { color: colors.muted }]}>Cancel</Text>
              </Pressable>

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Notification Preview Modal */}
      <Modal
        visible={previewNotification !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewNotification(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setPreviewNotification(null)}
        >
          <View style={[styles.notifModal, { backgroundColor: colors.background }]}>
            <View style={[styles.notifIcon, { backgroundColor: `${colors.primary}15` }]}>
              <IconSymbol name="bell.fill" size={32} color={colors.primary} />
            </View>
            <Text className="text-lg font-bold text-foreground text-center mt-4">
              {previewNotification?.title}
            </Text>
            <Text className="text-sm text-muted text-center mt-3 leading-relaxed">
              {previewNotification?.body}
            </Text>
            <Pressable
              onPress={() => setPreviewNotification(null)}
              style={({ pressed }) => [
                styles.saveButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1, marginTop: 24 },
              ]}
            >
              <Text style={styles.saveButtonText}>Got It</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  prescriptionCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  urgentBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  urgentText: {
    fontSize: 13,
    fontWeight: "600",
  },
  cardContent: {
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pillIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  medDetails: {
    flex: 1,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "500",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 0.5,
  },
  priceText: {
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
  },
  pharmacyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 0.5,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 24,
  },
  scanButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
    paddingHorizontal: 24,
  },
  handleBar: {
    alignItems: "center",
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  modalHeader: {
    marginBottom: 24,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  inputPrefix: {
    fontSize: 18,
    fontWeight: "700",
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  notifPreview: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  saveButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  // Notification preview modal
  notifModal: {
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    position: "absolute",
    left: 0,
    right: 0,
    top: "25%",
  },
  notifIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});
