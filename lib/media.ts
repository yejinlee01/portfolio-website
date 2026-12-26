import type { ProjectImage } from "./archive";
import { sitePath } from "./site-path";

export const mediaUrl = (image: ProjectImage) => sitePath(`/copy-work/${encodeURIComponent(image.file)}`);
export const mapThumbnailUrl = (image: ProjectImage) => sitePath(`/map-thumbs/${encodeURIComponent(image.file)}`);
