import { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  Platform,
  Dimensions,
  Modal,
  ActivityIndicator,
} from "react-native";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

type CareOption = "telemedicine" | "mental-health" | "specialty-care" | "dental-vision";

interface CareCard {
  id: CareOption;
  title: string;
  description: string;
  icon: string;
  color: string;
  copay: number;
  provider?: string;
  rating?: number;
  reviewCount?: number;
}

const CARE_OPTIONS: CareCard[] = [
  { id: "telemedicine", title: "Primary Care", description: "Talk to doctors from home", icon: "video.fill", color: "#0a7ea4", copay: 5, provider: "Teledoc", rating: 4.8, reviewCount: 2847 },
  { id: "mental-health", title: "Mental Health", description: "Licensed therapists & psychiatrists", icon: "heart.fill", color: "#EC4899", copay: 5, provider: "Teledoc", rating: 4.9, reviewCount: 1923 },
  { id: "specialty-care", title: "Specialty Care", description: "Dermatology, cardiology & more", icon: "person.fill", color: "#F59E0B", copay: 5, provider: "Teledoc", rating: 4.7, reviewCount: 1456 },
  { id: "dental-vision", title: "Dental & Vision", description: "Coming Soon", icon: "sparkles", color: "#8B5CF6", copay: 0 },
];

const FEATURES: Record<string, string[]> = {
  telemedicine: ["24/7 access to doctors", "Video and phone consultations", "Prescription delivery available", "No appointment wait times"],
  "mental-health": ["Licensed therapists & psychiatrists", "7 days a week availability", "Video and phone sessions", "Personalized treatment plans"],
  "specialty-care": ["Expert specialist consultations", "Case review and guidance", "Dermatology, cardiology & more", "Treatment recommendations"],
};

const TESTIMONIALS: Record<string, { author: string; rating: number; text: string; date: string }[]> = {
  telemedicine: [
    { author: "Sarah M.", rating: 5, text: "Quick consultation for my cold. Doctor was professional and prescribed exactly what I needed. Much better than waiting at urgent care!", date: "2 weeks ago" },
    { author: "James T.", rating: 5, text: "Booked within minutes. The $5 copay is unbeatable. Saved me a trip to the clinic.", date: "1 month ago" },
    { author: "Maria L.", rating: 4, text: "Great service overall. Had a minor wait, but the doctor was thorough.", date: "6 weeks ago" },
  ],
  "mental-health": [
    { author: "Joanna S.", rating: 5, text: "She had my background and was prepared. We jumped right in that first day to working on stuff. I had huge breakthroughs!", date: "3 weeks ago" },
    { author: "Olivia M.", rating: 5, text: "I was at a breaking point. She was so comforting and reassuring. Exactly what I needed!", date: "2 months ago" },
    { author: "Kristy T.", rating: 5, text: "My first session was amazing. So calming. I feel like we've been friends for years. Such a natural flowing process!", date: "1 month ago" },
  ],
  "specialty-care": [
    { author: "Robert D.", rating: 5, text: "Saw a cardiologist without leaving home. Reviewed my case thoroughly and provided clear guidance. Highly recommend.", date: "1 week ago" },
    { author: "Patricia H.", rating: 5, text: "Dermatologist consultation was excellent. Got expert opinion, prescription, and follow-up plan immediately.", date: "2 weeks ago" },
    { author: "Michael S.", rating: 5, text: "Expert medical opinion from a specialist. They reviewed everything and gave me confidence in my treatment plan.", date: "1 month ago" },
  ],
};

const AVAILABILITY: Record<string, { nextAvailable: string; slots: number }> = {
  telemedicine: { nextAvailable: "Within 15 minutes", slots: 12 },
  "mental-health": { nextAvailable: "Within 30 minutes", slots: 8 },
  "specialty-care": { nextAvailable: "Within 1 hour", slots: 5 },
};

const haptic = (style = Haptics.ImpactFeedbackStyle.Light) => {
  if (Platform.OS !== "web") Haptics.impactAsync(style);
};

export default function VirtualCareScreen() {
  const colors = useColors();
  const cardWidth = (Dimensions.get("window").width - 32 - 12) / 2;

  const [selected, setSelected] = useState<CareOption | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const card = CARE_OPTIONS.find((o) => o.id === selected);
  const reviews = selected ? TESTIMONIALS[selected] ?? [] : [];
  const avail = selected ? AVAILABILITY[selected] : null;
  const features = selected ? FEATURES[selected] ?? [] : [];

  const openModal = (opt: CareCard) => {
    haptic();
    setSelected(opt.id);
    setTestimonialIdx(0);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setSelected(null); setIsBooking(false); };

  const handleBooking = () => {
    haptic(Haptics.ImpactFeedbackStyle.Medium);
    setIsBooking(true);
    setTimeout(() => {
      setIsBooking(false);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      closeModal();
    }, 1500);
  };

  const renderCard = (opt: CareCard) => (
    <Pressable
      key={opt.id}
      onPress={() => openModal(opt)}
      style={({ pressed }) => ({ width: cardWidth, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
    >
      <View className="rounded-3xl p-6 items-center justify-center" style={{ backgroundColor: opt.color + "15", borderWidth: 2, borderColor: opt.color + "30", minHeight: 200 }}>
        <View className="w-16 h-16 rounded-full items-center justify-center mb-3" style={{ backgroundColor: opt.color + "25" }}>
          <IconSymbol name={opt.icon as any} size={32} color={opt.color} />
        </View>
        <Text className="text-lg font-bold text-center mb-1" style={{ color: colors.foreground }}>{opt.title}</Text>
        <Text className="text-xs text-center mb-3 leading-relaxed" style={{ color: colors.muted }}>{opt.description}</Text>
        {opt.rating && (
          <View className="flex-row items-center gap-1 mb-3">
            <Text className="text-sm font-bold" style={{ color: opt.color }}>★ {opt.rating}</Text>
            <Text className="text-xs" style={{ color: colors.muted }}>({opt.reviewCount})</Text>
          </View>
        )}
        {opt.copay > 0 && (
          <View className="px-3 py-1 rounded-full" style={{ backgroundColor: opt.color + "30" }}>
            <Text className="text-xs font-bold" style={{ color: opt.color }}>${opt.copay} copay</Text>
          </View>
        )}
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-4 pb-2 flex-row items-center">
          <Pressable onPress={() => { haptic(); window.history.back(); }} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <Text className="text-2xl font-bold" style={{ color: colors.primary }}>Back</Text>
          </Pressable>
        </View>

        <View className="px-6 pt-4 pb-8">
          <Text className="text-3xl font-bold mb-2" style={{ color: colors.foreground }}>Virtual Care Services</Text>
          <Text className="text-base leading-relaxed" style={{ color: colors.muted }}>Access quality healthcare at a fraction of the cost and time</Text>
        </View>

        <View className="px-6 pb-12">
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
            {CARE_OPTIONS.slice(0, 2).map(renderCard)}
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            {CARE_OPTIONS.slice(2, 4).map(renderCard)}
          </View>
        </View>
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeModal}>
        {card && (
          <ScreenContainer>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
              {/* Header */}
              <View className="px-6 pt-6 pb-4 flex-row justify-between items-center">
                <Text className="text-2xl font-bold" style={{ color: colors.foreground }}>{card.title}</Text>
                <Pressable onPress={closeModal} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
                  <Text className="text-2xl font-bold" style={{ color: colors.muted }}>✕</Text>
                </Pressable>
              </View>

              {/* Icon & Rating */}
              <View className="px-6 pt-6 pb-4 items-center">
                <View className="w-24 h-24 rounded-full items-center justify-center mb-4" style={{ backgroundColor: card.color + "20" }}>
                  <IconSymbol name={card.icon as any} size={48} color={card.color} />
                </View>
                {card.rating && (
                  <View className="flex-row items-center gap-2 mb-4">
                    <Text className="text-2xl font-bold" style={{ color: card.color }}>★ {card.rating}</Text>
                    <Text className="text-sm" style={{ color: colors.muted }}>({card.reviewCount} reviews)</Text>
                  </View>
                )}
                <Text className="text-base text-center leading-relaxed" style={{ color: colors.muted }}>{card.description}</Text>
              </View>

              {/* Pricing */}
              {card.copay > 0 && (
                <View className="px-6 py-4">
                  <View className="p-6 rounded-3xl" style={{ backgroundColor: card.color + "10", borderWidth: 2, borderColor: card.color + "30" }}>
                    <Text className="text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: card.color }}>Your Copay</Text>
                    <View className="flex-row items-baseline gap-2">
                      <Text className="text-5xl font-black" style={{ color: card.color }}>${card.copay}</Text>
                      <Text className="text-base font-semibold" style={{ color: colors.muted }}>per visit</Text>
                    </View>
                    {card.provider && <Text className="text-sm font-semibold mt-3" style={{ color: colors.muted }}>Provided by {card.provider}</Text>}
                  </View>
                </View>
              )}

              {/* Availability */}
              {avail && (
                <View className="px-6 py-4">
                  <View className="p-4 rounded-2xl flex-row items-center justify-between" style={{ backgroundColor: colors.surface }}>
                    <View>
                      <Text className="text-xs font-bold mb-1 uppercase" style={{ color: colors.muted }}>Next Available</Text>
                      <Text className="text-lg font-bold" style={{ color: colors.foreground }}>{avail.nextAvailable}</Text>
                      <Text className="text-xs mt-1" style={{ color: colors.muted }}>{avail.slots} slots available today</Text>
                    </View>
                    <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: card.color + "20" }}>
                      <Text className="text-2xl">📅</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Features */}
              {features.length > 0 && (
                <View className="px-6 py-4">
                  <Text className="text-lg font-bold mb-3" style={{ color: colors.foreground }}>What's Included</Text>
                  {features.map((f, i) => (
                    <View key={i} className="flex-row items-center gap-3 mb-3 p-3 rounded-2xl" style={{ backgroundColor: colors.surface }}>
                      <Text className="text-2xl" style={{ color: card.color }}>✓</Text>
                      <Text className="text-base font-medium flex-1" style={{ color: colors.foreground }}>{f}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Testimonials */}
              {reviews.length > 0 && (
                <View className="px-6 py-4">
                  <Text className="text-lg font-bold mb-3" style={{ color: colors.foreground }}>What Patients Say</Text>
                  <View className="p-4 rounded-2xl mb-3" style={{ backgroundColor: card.color + "10", borderWidth: 1, borderColor: card.color + "30" }}>
                    <View className="flex-row items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Text key={i} className="text-lg" style={{ color: i < reviews[testimonialIdx].rating ? card.color : colors.border }}>★</Text>
                      ))}
                    </View>
                    <Text className="text-sm leading-relaxed mb-3" style={{ color: colors.foreground }}>"{reviews[testimonialIdx].text}"</Text>
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="text-sm font-bold" style={{ color: colors.foreground }}>{reviews[testimonialIdx].author}</Text>
                        <Text className="text-xs" style={{ color: colors.muted }}>{reviews[testimonialIdx].date}</Text>
                      </View>
                      <Text className="text-xs" style={{ color: colors.muted }}>{testimonialIdx + 1} / {reviews.length}</Text>
                    </View>
                  </View>
                  {reviews.length > 1 && (
                    <View className="flex-row gap-2 justify-center">
                      <Pressable
                        onPress={() => setTestimonialIdx((i) => Math.max(0, i - 1))}
                        disabled={testimonialIdx === 0}
                        style={({ pressed }) => ({ opacity: testimonialIdx === 0 ? 0.5 : pressed ? 0.7 : 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.surface })}
                      >
                        <Text style={{ color: colors.foreground }}>← Prev</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setTestimonialIdx((i) => Math.min(reviews.length - 1, i + 1))}
                        disabled={testimonialIdx === reviews.length - 1}
                        style={({ pressed }) => ({ opacity: testimonialIdx === reviews.length - 1 ? 0.5 : pressed ? 0.7 : 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.surface })}
                      >
                        <Text style={{ color: colors.foreground }}>Next →</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              )}

              {/* Book Button */}
              <View className="px-6 py-6">
                <Pressable
                  onPress={handleBooking}
                  disabled={isBooking}
                  style={({ pressed }) => ({ width: "100%", backgroundColor: card.color, borderRadius: 16, paddingVertical: 16, opacity: pressed || isBooking ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
                >
                  {isBooking ? (
                    <View className="flex-row items-center justify-center gap-2">
                      <ActivityIndicator color="#fff" size="small" />
                      <Text className="text-center text-white font-bold text-lg">Booking...</Text>
                    </View>
                  ) : (
                    <Text className="text-center text-white font-bold text-lg">Schedule Consultation</Text>
                  )}
                </Pressable>
                <Text className="text-xs text-center mt-4 leading-relaxed" style={{ color: colors.muted }}>
                  Consultations are available 24/7. Most appointments can be scheduled within minutes.
                </Text>
              </View>
            </ScrollView>
          </ScreenContainer>
        )}
      </Modal>
    </ScreenContainer>
  );
}
