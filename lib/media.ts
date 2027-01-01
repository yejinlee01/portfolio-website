import type { ProjectImage } from "./archive";
import { sitePath } from "./site-path";

// Raise this after replacing photos under the same file name, so browsers fetch the new ones.
const IMAGE_VERSION = 5;

export const mediaUrl = (image: ProjectImage) => sitePath(`/copy-work/${encodeURIComponent(image.file)}`) + `?v=${IMAGE_VERSION}`;
export const mapThumbnailUrl = (image: ProjectImage) => sitePath(`/map-thumbs/${encodeURIComponent(image.file)}`) + `?v=${IMAGE_VERSION}`;
export const smallThumbnailUrl = (image: ProjectImage) => sitePath(`/map-thumbs-small/${encodeURIComponent(image.file)}`) + `?v=${IMAGE_VERSION}`;
