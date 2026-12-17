export const MAX_VIDEO_SIZE = 2 * 1024 * 1024 * 1024;

export function validateVideoFile(file: File): string | null {
  if (!file || typeof file.arrayBuffer !== "function") {
    return "No video file received";
  }

  if (!file.type || !file.type.startsWith("video/")) {
    return "The uploaded file must be a video";
  }

  if (file.size <= 0) {
    return "The uploaded video is empty";
  }

  if (file.size > MAX_VIDEO_SIZE) {
    return "The uploaded video exceeds the allowed size";
  }

  return null;
}
