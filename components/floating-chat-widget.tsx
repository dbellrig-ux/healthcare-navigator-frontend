import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  Animated,
  StyleSheet,
} from "react-native";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { ChatMessage } from "@/lib/types";
import { getActivePrescriptions, type Prescription } from "@/lib/prescription-store";

interface FloatingChatWidgetProps {
  visible?: boolean;
}

export function FloatingChatWidget({ visible = true }: FloatingChatWidgetProps) {
  const colors = useColors();
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hi! I'm your healthcare assistant. Ask me about medication prices, find affordable care, or get healthcare advice.",
      timestamp: new Date().toISOString(),
      suggestedActions: [
        { label: "Check drug prices", action: "drug_pricing" },
        { label: "Find affordable care", action: "find_doctor" },
        { label: "Insurance questions", action: "insurance_question" },
      ],
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const chatMutation = trpc.chat.useMutation();

  useEffect(() => {
    getActivePrescriptions().then(setPrescriptions).catch(console.error);
  }, [isExpanded]);

  const handlePillPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setIsExpanded(!isExpanded);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || chatMutation.isPending) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const response = await chatMutation.mutateAsync({
        messages: [...messages, userMessage].map((msg) => ({
          role: msg.role as "system" | "user" | "assistant",
          content: String(msg.content),
        })),
        context: {
          copay: null,
          insurancePlan: null,
          zipCode: "10001",
          prescriptions: prescriptions.map((rx) => ({
            id: rx.id,
            medicationName: rx.medicationName,
            brandName: rx.brandName,
            dosage: rx.dosage,
            quantity: rx.quantity,
            daysSupply: rx.daysSupply,
            fillDate: rx.fillDate,
            refillDate: rx.refillDate,
            refillsRemaining: rx.refillsRemaining,
            prescriber: rx.prescriber,
            pharmacyName: rx.pharmacyName,
            copay: rx.copay,
            lowestPrice: rx.lowestPrice,
            isActive: rx.isActive,
          })),
        },
      });

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: String(response.message),
        timestamp: new Date().toISOString(),
        intent: response.intent,
        pricingResults: response.pricingResults as ChatMessage["pricingResults"],
        suggestedActions: response.suggestedActions as ChatMessage["suggestedActions"],
      };

      setMessages((prev) => [...prev, assistantMessage]);

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const handleSend = () => sendMessage(inputText);

  if (!visible) return null;

  // Collapsed pill view
  if (!isExpanded) {
    return (
      <Animated.View
        style={{
          position: "absolute",
          bottom: 20,
          right: 20,
          transform: [{ scale: scaleAnim }],
          zIndex: 1000,
        }}
      >
        <Pressable
          onPress={handlePillPress}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              borderRadius: 50,
              paddingHorizontal: 16,
              paddingVertical: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              opacity: pressed ? 0.8 : 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            },
          ]}
        >
          <IconSymbol name="sparkles" size={18} color="#FFFFFF" />
          <Text style={{ color: "#FFFFFF", fontWeight: "600", fontSize: 14 }}>
            Ask AI
          </Text>
        </Pressable>
      </Animated.View>
    );
  }

  // Expanded modal view
  return (
    <Modal
      visible={isExpanded}
      transparent
      animationType="slide"
      onRequestClose={() => setIsExpanded(false)}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[styles.modalContainer, { backgroundColor: colors.background }]}
        >
          {/* Header */}
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.modalHeaderLeft}>
              <IconSymbol name="sparkles" size={18} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                Healthcare Assistant
              </Text>
            </View>
            <Pressable
              onPress={() => setIsExpanded(false)}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 8 }]}
            >
              <IconSymbol name="xmark" size={20} color={colors.foreground} />
            </Pressable>
          </View>

          {/* Chat Messages */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.chatScroll}
            contentContainerStyle={styles.chatContent}
            onContentSizeChange={() =>
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.map((message) => (
              <View key={message.id} style={styles.msgWrapper}>
                <View
                  style={[
                    styles.msgRow,
                    {
                      justifyContent:
                        message.role === "user" ? "flex-end" : "flex-start",
                    },
                  ]}
                >
                  {message.role !== "user" && (
                    <View
                      style={[
                        styles.msgAvatar,
                        { backgroundColor: colors.primary + "15" },
                      ]}
                    >
                      <IconSymbol name="sparkles" size={12} color={colors.primary} />
                    </View>
                  )}
                  <View
                    style={[
                      styles.msgBubble,
                      message.role === "user"
                        ? { backgroundColor: colors.primary }
                        : {
                            backgroundColor: colors.surface,
                            borderWidth: 1,
                            borderColor: colors.border,
                          },
                    ]}
                  >
                    <Text
                      style={[
                        styles.msgText,
                        {
                          color:
                            message.role === "user"
                              ? "#FFFFFF"
                              : colors.foreground,
                        },
                      ]}
                    >
                      {message.content}
                    </Text>
                  </View>
                </View>

                {/* Pricing results */}
                {message.role !== "user" &&
                  message.pricingResults &&
                  message.pricingResults.length > 0 && (
                    <View style={styles.pricingWrapper}>
                      {message.pricingResults.map((result, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.pricingRow,
                            { borderBottomColor: colors.border },
                          ]}
                        >
                          <View style={styles.pricingLeft}>
                            <Text
                              style={[
                                styles.pricingPharmacy,
                                { color: colors.foreground },
                              ]}
                            >
                              {result.pharmacy}
                            </Text>
                            <Text
                              style={[
                                styles.pricingSource,
                                { color: colors.muted },
                              ]}
                            >
                              {result.source}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.pricingPrice,
                              {
                                color:
                                  idx === 0 ? colors.success : colors.foreground,
                              },
                            ]}
                          >
                            ${result.price.toFixed(2)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                {/* Suggested actions */}
                {message.role !== "user" &&
                  message.suggestedActions &&
                  message.suggestedActions.length > 0 && (
                    <View style={styles.suggestedRow}>
                      {message.suggestedActions.map((action, idx) => (
                        <Pressable
                          key={idx}
                          onPress={() => sendMessage(action.label)}
                          style={({ pressed }) => [
                            styles.suggestedChip,
                            {
                              backgroundColor: colors.surface,
                              borderColor: colors.primary,
                              opacity: pressed ? 0.7 : 1,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.suggestedText,
                              { color: colors.primary },
                            ]}
                          >
                            {action.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
              </View>
            ))}

            {chatMutation.isPending && (
              <View style={[styles.msgRow, { justifyContent: "flex-start" }]}>
                <View
                  style={[
                    styles.msgAvatar,
                    { backgroundColor: colors.primary + "15" },
                  ]}
                >
                  <IconSymbol name="sparkles" size={12} color={colors.primary} />
                </View>
                <View
                  style={[
                    styles.msgBubble,
                    {
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    },
                  ]}
                >
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={{ fontSize: 12, color: colors.muted }}>
                    Searching...
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Input Area */}
          <View
            style={[
              styles.inputArea,
              {
                borderTopColor: colors.border,
                backgroundColor: colors.background,
              },
            ]}
          >
            <View style={styles.inputRow}>
              <View
                style={[
                  styles.inputBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TextInput
                  style={[styles.inputText, { color: colors.foreground }]}
                  placeholder="Ask me anything..."
                  placeholderTextColor={colors.muted}
                  value={inputText}
                  onChangeText={setInputText}
                  multiline
                  maxLength={500}
                  returnKeyType="send"
                  onSubmitEditing={handleSend}
                  editable={!chatMutation.isPending}
                />
              </View>

              <Pressable
                onPress={handleSend}
                disabled={!inputText.trim() || chatMutation.isPending}
                style={({ pressed }) => [
                  styles.sendBtn,
                  {
                    backgroundColor: colors.primary,
                    opacity:
                      !inputText.trim() || chatMutation.isPending
                        ? 0.4
                        : pressed
                          ? 0.8
                          : 1,
                  },
                ]}
              >
                <IconSymbol name="paperplane.fill" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: "85%",
    flexDirection: "column",
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  chatScroll: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  chatContent: {
    paddingBottom: 16,
  },
  msgWrapper: {
    marginBottom: 10,
  },
  msgRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    marginBottom: 2,
  },
  msgAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  msgBubble: {
    maxWidth: "80%",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  pricingWrapper: {
    marginLeft: 30,
    marginTop: 6,
    marginRight: 8,
  },
  pricingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 0.5,
  },
  pricingLeft: {
    flex: 1,
  },
  pricingPharmacy: {
    fontSize: 13,
    fontWeight: "600",
  },
  pricingSource: {
    fontSize: 11,
  },
  pricingPrice: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
  suggestedRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginLeft: 30,
    marginTop: 8,
  },
  suggestedChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  suggestedText: {
    fontSize: 12,
    fontWeight: "500",
  },
  inputArea: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 0.5,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  inputBox: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  inputText: {
    flex: 1,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
});
