import { View, Text } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface DeductibleTrackerProps {
  totalDeductible: number;
  yearToDateSpent: number;
  planName?: string;
  planType?: string;
}

export function DeductibleTracker({
  totalDeductible,
  yearToDateSpent,
  planName,
  planType,
}: DeductibleTrackerProps) {
  const colors = useColors();

  // Calculate remaining and progress
  const remaining = Math.max(0, totalDeductible - yearToDateSpent);
  const progress = totalDeductible > 0 ? (yearToDateSpent / totalDeductible) * 100 : 0;
  const progressPercent = Math.min(100, Math.max(0, progress));

  // Format currency
  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  // Determine status color
  const getStatusColor = () => {
    if (progressPercent < 25) return colors.success;
    if (progressPercent < 75) return colors.warning;
    return colors.error;
  };

  const statusColor = getStatusColor();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 12,
      }}
    >
      {/* Header */}
      <View>
        <Text className="text-sm font-semibold text-muted">Deductible Progress</Text>
        {planName && (
          <Text className="text-xs text-muted mt-1">{planName}</Text>
        )}
      </View>

      {/* Progress Bar */}
      <View
        style={{
          height: 8,
          backgroundColor: colors.border,
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${progressPercent}%`,
            backgroundColor: statusColor,
            borderRadius: 4,
          }}
        />
      </View>

      {/* Stats Row */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View>
          <Text className="text-xs text-muted mb-1">Spent</Text>
          <Text className="text-lg font-bold text-foreground">
            {formatCurrency(yearToDateSpent)}
          </Text>
        </View>

        <View style={{ alignItems: "center" }}>
          <Text className="text-xs text-muted mb-1">Progress</Text>
          <Text className="text-lg font-bold" style={{ color: statusColor }}>
            {progressPercent.toFixed(0)}%
          </Text>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <Text className="text-xs text-muted mb-1">Remaining</Text>
          <Text className="text-lg font-bold text-foreground">
            {formatCurrency(remaining)}
          </Text>
        </View>
      </View>

      {/* Info Text */}
      <View
        style={{
          backgroundColor: colors.background,
          borderRadius: 8,
          padding: 8,
        }}
      >
        {remaining === 0 ? (
          <Text className="text-xs text-success font-semibold">
            ✓ Deductible met! You've reached your annual deductible.
          </Text>
        ) : (
          <Text className="text-xs text-muted">
            {remaining > 0
              ? `${formatCurrency(remaining)} remaining until deductible is met`
              : "Deductible tracking unavailable"}
          </Text>
        )}
      </View>

      {/* Tip */}
      <View
        style={{
          backgroundColor: colors.primary,
          opacity: 0.1,
          borderRadius: 8,
          padding: 8,
          borderLeftWidth: 3,
          borderLeftColor: colors.primary,
        }}
      >
        <Text className="text-xs text-foreground font-semibold">
          💡 Pay cash, file receipt, count toward deductible
        </Text>
      </View>
    </View>
  );
}
