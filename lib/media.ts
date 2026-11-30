import thumbnailKeys from "./map-thumbnail-keys.json";

const thumbnails = new Set(thumbnailKeys);
const previewKey = (key: string) => key.replace(/^snapshot-/, "");

export function mediaUrl(key: string) {
  if (key.startsWith("snapshot-") && thumbnails.has(previewKey(key))) return `/copy-work/${encodeURIComponent(previewKey(key))}.webp`;
  return `/media/${encodeURIComponent(key)}`;
}

export function mapThumbnailUrl(key: string) {
  const name = previewKey(key);
  return thumbnails.has(name) ? `/map-thumbs/${encodeURIComponent(name)}.webp` : mediaUrl(key);
}
