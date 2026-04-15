import { useState, useRef, useCallback, useEffect } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { ChatMessage } from "@/lib/types";
import { getActivePrescriptions, type Prescription } from "@/lib/prescription-store";
import { DeductibleTracker } from "@/components/deductible-tracker";
import { OpiateInfoCard } from "@/components/opiate-info-card";
import { useInsuranceProfile } from "@/hooks/use-insurance-profile";

// Consolidated route map used by both welcome actions and suggested actions
const ROUTE_MAP: Record<string, string> = {
  drug_pricing: "/rx-pricing",
  prescription_query: "/my-prescriptions",
  find_doctor: "/dpc-directory",
  procedure_pricing: "/price-transparency",
  insurance_question: "/personal-health-info",
  virtual_care: "/virtual-care",
  pill_scanner: "/pill-scanner",
  find_pharmacy: "/rx-pricing",
  refill_reminder: "/my-prescriptions",
};

// Welcome action definitions
const WELCOME_ACTIONS = [
  { id: "drug_pricing", label: "Compare Drug Prices", icon: "pill.fill", color: "#0a7ea4" },
  { id: "find_doctor", label: "Find a Doctor", icon: "stethoscope", color: "#22C55E" },
  { id: "procedure_pricing", label: "Procedure Costs", icon: "dollarsign.circle.fill", color: "#F59E0B" },
  { id: "insurance_question", label: "Insurance Help", icon: "shield.fill", color: "#8B5CF6" },
  { id: "virtual_care", label: "Virtual Care", icon: "video.fill", color: "#EC4899" },
  { id: "general", label: "Something Else", icon: "message.fill", color: "#687076" },
] as const;

// --- Sub-components ---

function PricingCard({ results, colors }: {
  results: NonNullable<ChatMessage["pricingResults"]>;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[s.pricingContainer, { borderColor: colors.border }]}>
      <View style={s.pricingHeader}>
        <IconSymbol name="dollarsign.circle.fill" size={16} color={colors.success} />
        <Text style={[s.pricingTitle, { color: colors.foreground }]}>Lowest Prices Found</Text>
      </View>
      {results.map((r, i) => (
        <View key={i} style={[s.pricingRow, { borderBottomColor: colors.border }, i === results.length - 1 && { borderBottomWidth: 0 }]}>
          <View style={s.pricingRowLeft}>
            <Text style={[s.pricingRank, { color: colors.primary }]}>#{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[s.pharmacyName, { color: colors.foreground }]}>{r.pharmacy}</Text>
              {r.address && <Text style={[s.pharmacyAddress, { color: colors.muted }]} numberOfLines={1}>{r.address}</Text>}
              <Text style={[s.pricingSource, { color: colors.muted }]}>{r.source}</Text>
            </View>
          </View>
          <Text style={[s.pricingAmount, { color: i === 0 ? colors.success : colors.foreground }]}>
            ${r.price.toFixed(2)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function SuggestedActions({ actions, onPress, colors }: {
  actions: NonNullable<ChatMessage["suggestedActions"]>;
  onPress: (label: string, action?: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={s.suggestedContainer}>
      {actions.map((a, i) => (
        <Pressable
          key={i}
          onPress={() => onPress(a.label, a.action)}
          style={({ pressed }) => [s.suggestedChip, { backgroundColor: colors.surface, borderColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
        >
          <Text style={[s.suggestedText, { color: colors.primary }]}>{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// --- Main Screen ---

export default function AIAssistantScreen() {
  const colors = useColors();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const { profile: insuranceProfile } = useInsuranceProfile();
  const chatMutation = trpc.chat.useMutation();

  useEffect(() => {
    getActivePrescriptions().then(setPrescriptions).catch(console.error);
  }, []);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const haptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== "web") Haptics.impactAsync(style);
  };

  const navigateOrChat = (id: string, fallbackPrompt?: string) => {
    if (ROUTE_MAP[id]) {
      router.push(ROUTE_MAP[id] as any);
    } else if (fallbackPrompt) {
      sendMessage(fallbackPrompt);
    }
  };

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || chatMutation.isPending) return;
    haptic();
    setShowWelcome(false);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    scrollToBottom();

    try {
      const response = await chatMutation.mutateAsync({
        messages: [...messages, userMsg].map((m) => ({
          role: m.role as "system" | "user" | "assistant",
          content: String(m.content),
        })),
        context: {
          copay: null,
          insurancePlan: null,
          zipCode: "10001",
          prescriptions: prescriptions.map((rx) => ({
            id: rx.id, medicationName: rx.medicationName, brandName: rx.brandName,
            dosage: rx.dosage, quantity: rx.quantity, daysSupply: rx.daysSupply,
            fillDate: rx.fillDate, refillDate: rx.refillDate,
            refillsRemaining: rx.refillsRemaining, prescriber: rx.prescriber,
            pharmacyName: rx.pharmacyName, copay: rx.copay,
            lowestPrice: rx.lowestPrice, isActive: rx.isActive,
          })),
        },
      });

      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: String(response.message),
        timestamp: new Date().toISOString(),
        intent: response.intent,
        pricingResults: response.pricingResults as ChatMessage["pricingResults"],
        suggestedActions: response.suggestedActions as ChatMessage["suggestedActions"],
      }]);
      scrollToBottom();
    } catch {
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date().toISOString(),
      }]);
      scrollToBottom();
    }
  }, [messages, chatMutation, scrollToBottom, prescriptions]);

  const renderWelcome = () => (
    <View style={s.welcomeContainer}>
      <View style={[s.avatarContainer, { backgroundColor: colors.primary + "15" }]}>
        <IconSymbol name="sparkles" size={40} color={colors.primary} />
      </View>
      <Text style={[s.welcomeTitle, { color: colors.foreground }]}>
        Hi there! I'm your{"\n"}Healthcare Navigator
      </Text>
      <Text style={[s.welcomeSubtitle, { color: colors.muted }]}>
        I can help you find the lowest prices on medications, locate affordable doctors, understand your insurance, and more. What would you like help with?
      </Text>

      <View style={s.actionsGrid}>
        {WELCOME_ACTIONS.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => {
              haptic(Haptics.ImpactFeedbackStyle.Medium);
              if (action.id === "general") { setShowWelcome(false); return; }
              navigateOrChat(action.id);
            }}
            style={({ pressed }) => [
              s.actionCard,
              { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <View style={[s.actionIconContainer, { backgroundColor: action.color + "18" }]}>
              <IconSymbol name={action.icon as any} size={22} color={action.color} />
            </View>
            <Text style={[s.actionLabel, { color: colors.foreground }]} numberOfLines={2}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: 8 }}>
        <DeductibleTracker
          totalDeductible={insuranceProfile?.deductible || 250000}
          yearToDateSpent={85000}
          planName={insuranceProfile?.planName || "Blue Cross PPO"}
          planType={insuranceProfile?.planType || "PPO"}
        />
      </View>
      <View style={{ marginTop: 8 }}>
        <OpiateInfoCard />
      </View>
    </View>
  );

  const renderMessage = (message: ChatMessage) => {
    const isUser = message.role === "user";
    return (
      <View key={message.id} style={s.messageWrapper}>
        <View style={[s.messageBubbleRow, { justifyContent: isUser ? "flex-end" : "flex-start" }]}>
          {!isUser && (
            <View style={[s.messageAvatar, { backgroundColor: colors.primary + "15" }]}>
              <IconSymbol name="sparkles" size={14} color={colors.primary} />
            </View>
          )}
          <View style={[
            s.messageBubble,
            isUser
              ? { backgroundColor: colors.primary, maxWidth: "78%" }
              : { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, maxWidth: "85%" },
          ]}>
            <Text style={[s.messageText, { color: isUser ? "#FFFFFF" : colors.foreground }]}>
              {message.content}
            </Text>
          </View>
        </View>
        {!isUser && message.pricingResults && message.pricingResults.length > 0 && (
          <View style={s.pricingCardWrapper}>
            <PricingCard results={message.pricingResults} colors={colors} />
          </View>
        )}
        {!isUser && message.suggestedActions && message.suggestedActions.length > 0 && (
          <SuggestedActions
            actions={message.suggestedActions}
            onPress={(label, action) => {
              getActivePrescriptions().then(setPrescriptions).catch(console.error);
              if (action && ROUTE_MAP[action]) { router.push(ROUTE_MAP[action] as any); return; }
              sendMessage(label);
            }}
            colors={colors}
          />
        )}
      </View>
    );
  };

  return (
    <ScreenContainer className="bg-background p-0" edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View style={s.container}>
          <ScrollView
            ref={scrollViewRef}
            style={s.scrollView}
            contentContainerStyle={s.scrollContent}
            onContentSizeChange={() => { if (!showWelcome) scrollToBottom(); }}
            keyboardShouldPersistTaps="handled"
          >
            {showWelcome ? renderWelcome() : (
              <>
                {messages.map(renderMessage)}
                {chatMutation.isPending && (
                  <View style={s.loadingContainer}>
                    <View style={[s.messageAvatar, { backgroundColor: colors.primary + "15" }]}>
                      <IconSymbol name="sparkles" size={14} color={colors.primary} />
                    </View>
                    <View style={[s.loadingBubble, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}>
                      <ActivityIndicator size="small" color={colors.primary} />
                      <Text style={[s.loadingText, { color: colors.muted }]}>Searching for the best options...</Text>
                    </View>
                  </View>
                )}
              </>
            )}
          </ScrollView>

          <View style={[s.inputContainer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
            <View style={s.inputRow}>
              <View style={[s.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <TextInput
                  style={[s.input, { color: colors.foreground }]}
                  placeholder={showWelcome ? "Or type your question here..." : "Ask me anything..."}
                  placeholderTextColor={colors.muted}
                  value={inputText}
                  onChangeText={setInputText}
                  multiline
                  maxLength={500}
                  returnKeyType="send"
                  onSubmitEditing={() => sendMessage(inputText)}
                  editable={!chatMutation.isPending}
                />
              </View>
              <Pressable
                onPress={() => sendMessage(inputText)}
                disabled={!inputText.trim() || chatMutation.isPending}
                style={({ pressed }) => [
                  s.sendButton,
                  { backgroundColor: colors.primary, opacity: !inputText.trim() || chatMutation.isPending ? 0.4 : pressed ? 0.7 : 1 },
                ]}
              >
                <IconSymbol name="paperplane.fill" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

// --- Styles ---

const s = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 16 },

  // Welcome
  welcomeContainer: { paddingHorizontal: 16, paddingTop: 12, alignItems: "center" },
  avatarContainer: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  welcomeTitle: { fontSize: 22, fontWeight: "700", textAlign: "center", lineHeight: 28, marginBottom: 6 },
  welcomeSubtitle: { fontSize: 13, textAlign: "center", lineHeight: 18, marginBottom: 16, paddingHorizontal: 4 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, width: "100%" },
  actionCard: { width: "46%", paddingVertical: 12, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, alignItems: "center", gap: 6 },
  actionIconContainer: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontSize: 12, fontWeight: "600", textAlign: "center" },

  // Messages
  messageWrapper: { marginBottom: 8, paddingHorizontal: 12 },
  messageBubbleRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  messageAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  messageBubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  messageText: { fontSize: 15, lineHeight: 22 },

  // Pricing
  pricingCardWrapper: { marginLeft: 36, marginTop: 8, marginRight: 12 },
  pricingContainer: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  pricingHeader: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 10 },
  pricingTitle: { fontSize: 13, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  pricingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 0.5 },
  pricingRowLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  pricingRank: { fontSize: 14, fontWeight: "700", width: 24 },
  pharmacyName: { fontSize: 14, fontWeight: "600" },
  pharmacyAddress: { fontSize: 11, marginTop: 1 },
  pricingSource: { fontSize: 11, marginTop: 2 },
  pricingAmount: { fontSize: 18, fontWeight: "700", marginLeft: 8 },

  // Suggested actions
  suggestedContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginLeft: 36, marginTop: 10, marginRight: 12 },
  suggestedChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  suggestedText: { fontSize: 13, fontWeight: "500" },

  // Loading
  loadingContainer: { flexDirection: "row", alignItems: "flex-end", gap: 8, paddingHorizontal: 12, marginBottom: 8 },
  loadingBubble: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  loadingText: { fontSize: 13 },

  // Input
  inputContainer: { paddingHorizontal: 12, paddingVertical: 12, borderTopWidth: 0.5 },
  inputRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  inputWrapper: { flex: 1, borderRadius: 24, borderWidth: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 },
  input: { flex: 1, fontSize: 15, maxHeight: 100 },
  sendButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
});
