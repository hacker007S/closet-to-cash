import { Platform } from "react-native";
import * as ImageManipulator from "expo-image-manipulator";

export function formatPrice(price: number): string {
  return `$${price.toFixed(0)}`;
}

export function formatPriceRange(low: number, high: number): string {
  return `$${low.toFixed(0)} – $${high.toFixed(0)}`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
}
export async function processImage(uri: string): Promise<string> {
  // On web, data URLs don't work with ImageManipulator
  if (Platform.OS === "web") {
    return uri;
  }
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1024 } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
  );
  return result.uri;
}

export async function imageToBase64(uri: string): Promise<string> {
  // If already a data URL, extract the base64 part
  if (uri.startsWith("data:")) {
    return uri.split(",")[1];
  }
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}