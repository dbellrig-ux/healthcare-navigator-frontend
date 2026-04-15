import { useState } from "react";
import { TextInput, TextInputProps, View, StyleSheet } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface FocusedTextInputProps extends TextInputProps {
  containerStyle?: any;
}

export function FocusedTextInput({
  containerStyle,
  style,
  ...props
}: FocusedTextInputProps) {
  const colors = useColors();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        {
          borderRadius: 8,
          overflow: "hidden",
          transform: isFocused ? [{ scale: 1.02 }] : [{ scale: 1 }],
          shadowColor: isFocused ? colors.primary : "transparent",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: isFocused ? 0.3 : 0,
          shadowRadius: isFocused ? 8 : 0,
          elevation: isFocused ? 4 : 0,
        },
        containerStyle,
      ]}
    >
      <TextInput
        {...props}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          {
            backgroundColor: colors.surface,
            borderRadius: 8,
            padding: 12,
            borderWidth: 2,
            borderColor: isFocused ? colors.primary : colors.border,
            color: colors.foreground,
            fontSize: 16,
          },
          style,
        ]}
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}
