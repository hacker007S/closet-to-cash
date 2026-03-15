// Simple in-memory store for passing captured image between pages
// This avoids the URL length limit issue with data URLs on web

let pendingImageUri: string | null = null;

export function setPendingImage(uri: string) {
  pendingImageUri = uri;
}

export function getPendingImage(): string | null {
  const uri = pendingImageUri;
  pendingImageUri = null; // Clear after reading
  return uri;
}