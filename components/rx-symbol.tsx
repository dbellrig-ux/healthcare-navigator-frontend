import React from "react";
import { View, Text } from "react-native";

interface RxSymbolProps {
  size?: number;
  color?: string;
}

/**
 * Custom Rx symbol component
 * Displays the classic pharmacy Rx symbol
 */
export function RxSymbol({ size = 24, color = "#000" }: RxSymbolProps) {
  const fontSize = size * 0.8;
  const padding = size * 0.1;

  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          fontSize: fontSize,
          fontWeight: "bold",
          color: color,
          lineHeight: size,
        }}
      >
        ℞
      </Text>
    </View>
  );
}
