import { useState } from "react";
import { Platform } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { processImage } from "../lib/utils";

export function useCamera() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  async function takePhoto(cameraRef: React.RefObject<CameraView>) {
    if (!cameraRef.current) return null;
    try {
      setProcessing(true);
      if (Platform.OS === "web") {
        // Web: capture from the video element inside CameraView
        const video = document.querySelector("video");
        if (!video) {
          console.error("No video element found");
          return null;
        }
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        setPhoto(dataUrl);
        return dataUrl;
      } else {
        // Native: use CameraView API
        const result = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        if (result?.uri) {
          const processed = await processImage(result.uri);
          setPhoto(processed);
          return processed;
        }
        return null;
      }
    } catch (err) {
      console.error("Failed to take photo:", err);
      return null;
    } finally {
      setProcessing(false);
    }
  }
  async function pickFromGallery() {
    try {
      setProcessing(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (!result.canceled && result.assets[0]) {
        if (Platform.OS === "web") {
          setPhoto(result.assets[0].uri);
          return result.assets[0].uri;
        }
        const processed = await processImage(result.assets[0].uri);
        setPhoto(processed);
        return processed;
      }
      return null;
    } catch (err) {
      console.error("Failed to pick image:", err);
      return null;
    } finally {
      setProcessing(false);
    }
  }

  function clearPhoto() {
    setPhoto(null);
  }

  return {
    permission,
    requestPermission,
    photo,
    processing,
    takePhoto,
    pickFromGallery,
    clearPhoto,
  };
}