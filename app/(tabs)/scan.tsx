import { View, Text, TouchableOpacity, Image } from "react-native";
import { useRef, useState } from "react";
import { useRouter } from "expo-router";
import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useCamera } from "../../hooks/useCamera";
import { setPendingImage } from "../../lib/scanStore";
import { Button } from "../../components/ui/Button";

export default function ScanScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const { permission, requestPermission, photo, processing, takePhoto, pickFromGallery, clearPhoto } = useCamera();
  const [flash, setFlash] = useState(false);

  // Permission not determined yet
  if (!permission) return <View className="flex-1 bg-ink" />;

  // Permission denied
  if (!permission.granted) {
    return (
      <View className="flex-1 bg-bg items-center justify-center p-8">
        <Ionicons name="camera-outline" size={64} color="#ccc" />
        <Text className="text-xl font-bold text-ink mt-4 text-center">Camera Access Needed</Text>
        <Text className="text-muted text-center mt-2 mb-6">
          We need your camera to scan items and estimate their value.
        </Text>
        <Button title="Grant Camera Access" onPress={requestPermission} />
      </View>
    );
  }

  // Photo preview mode
  if (photo) {
    return (
      <View className="flex-1 bg-ink">
        <Image source={{ uri: photo }} className="flex-1" resizeMode="contain" />
        <View className="absolute bottom-0 left-0 right-0 p-6 pb-12 bg-black/50">
          <Button
            title="Use This Photo"
            onPress={() => {
              setPendingImage(photo);
              router.push({ pathname: "/results/new", params: { fromScan: "true" } });
              clearPhoto();
            }}
          />
          <TouchableOpacity className="mt-3 items-center" onPress={clearPhoto}>
            <Text className="text-white font-semibold">Retake</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Camera mode
  return (
    <View className="flex-1 bg-ink">
      <CameraView
        ref={cameraRef}
        className="flex-1"
        facing="back"
        flash={flash ? "on" : "off"}
      >
        {/* Frame overlay */}
        <View className="flex-1 items-center justify-center">
          <View className="w-72 h-72 border-2 border-white/50 rounded-3xl items-center justify-end pb-4">
            <Text className="text-white/70 text-sm">Place item in frame</Text>
          </View>
        </View>

        {/* Flash toggle */}
        <TouchableOpacity
          className="absolute top-14 right-5 bg-black/40 p-3 rounded-full"
          onPress={() => setFlash(!flash)}
        >
          <Ionicons name={flash ? "flash" : "flash-off"} size={22} color="#fff" />
        </TouchableOpacity>

        {/* Controls */}
        <View className="items-center pb-12 pt-4">
          <TouchableOpacity
            className="w-20 h-20 rounded-full border-4 border-white bg-white/20 items-center justify-center"
            onPress={() => takePhoto(cameraRef)}
            disabled={processing}
          >
            <View className="w-16 h-16 rounded-full bg-white" />
          </TouchableOpacity>
          <TouchableOpacity className="mt-4" onPress={pickFromGallery} disabled={processing}>
            <Text className="text-white/80 font-medium">Upload from Gallery</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}
