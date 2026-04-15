// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "dollarsign.circle.fill": "attach-money",
  "video.fill": "videocam",
  "message.fill": "chat",
  "person.fill": "person",
  "magnifyingglass": "search",
  "heart.fill": "favorite",
  "calendar": "event",
  "phone.fill": "phone",
  "location.fill": "location-on",
  "prescription": "local-pharmacy",
  "gear": "settings",
  "questionmark.circle.fill": "help",
  "info.circle.fill": "info",
  "building.2.fill": "domain",
  "flask.fill": "science",
  "cross.case.fill": "medical-services",
  "stethoscope": "healing",
  "shield.fill": "shield",
  "pill.fill": "medication",
  "waveform.path.ecg": "monitor-heart",
  "sparkles": "auto-awesome",
  "arrow.right": "arrow-forward",
  "chevron.left": "chevron-left",
  "xmark": "close",
  "checkmark.circle.fill": "check-circle",
  "camera.fill": "photo-camera",
  "photo.fill": "photo-library",
  "trash.fill": "delete",
  "pencil": "edit",
  "clock.fill": "schedule",
  "exclamationmark.triangle.fill": "warning",
  "bell.fill": "notifications",
  "plus.circle.fill": "add-circle",
  "doc.text.fill": "description",
  "list.bullet.clipboard.fill": "assignment",
} as unknown as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
