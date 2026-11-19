import { expect, test } from "bun:test";
import { nativeRecordingType, usesNativeVideoCamera } from "../../src/lib/campus-native-recording";

test("selects native capture for iPhone, Android and iPad with desktop user agent", () => {
  expect(usesNativeVideoCamera("Mozilla iPhone", 5)).toBe(true);
  expect(usesNativeVideoCamera("Mozilla Android", 5)).toBe(true);
  expect(usesNativeVideoCamera("Mozilla Macintosh", 5)).toBe(true);
  expect(usesNativeVideoCamera("Mozilla Macintosh", 0)).toBe(false);
});

test("accepts native MOV and MP4, including generic MIME metadata", () => {
  expect(nativeRecordingType("video/quicktime", "IMG_001.MOV")).toBe("video/quicktime");
  expect(nativeRecordingType("video/x-quicktime", "video.mov")).toBe("video/quicktime");
  expect(nativeRecordingType("", "VID_001.mp4")).toBe("video/mp4");
  expect(nativeRecordingType("application/octet-stream", "IMG_001.MOV")).toBe("video/quicktime");
  expect(nativeRecordingType("image/png", "not-video.mov")).toBeUndefined();
});
