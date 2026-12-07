import { describe, expect, it } from "vitest";
import { isHandheldDevice, type DeviceSignals } from "./device";

const desktop: DeviceSignals = {
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
  platform: "MacIntel",
  maxTouchPoints: 0,
  touchFirst: false,
  shortSide: 985,
};

describe("isHandheldDevice", () => {
  it("lets laptops and desktops in, even with a narrow window or small screen", () => {
    expect(isHandheldDevice(desktop)).toBe(false);
    expect(isHandheldDevice({ ...desktop, shortSide: 600 })).toBe(false);
  });
  it("lets a touch-screen Windows laptop in", () => {
    expect(isHandheldDevice({ ...desktop, platform: "Win32", userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0", maxTouchPoints: 10, shortSide: 800 })).toBe(false);
  });
  it("stops phones", () => {
    expect(isHandheldDevice({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1", platform: "iPhone", maxTouchPoints: 5, touchFirst: true, shortSide: 390 })).toBe(true);
    expect(isHandheldDevice({ userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131.0 Mobile Safari/537.36", platform: "Linux armv81", maxTouchPoints: 5, touchFirst: true, shortSide: 412 })).toBe(true);
  });
  it("stops Android tablets", () => {
    expect(isHandheldDevice({ userAgent: "Mozilla/5.0 (Linux; Android 14; SM-X710) Chrome/131.0 Safari/537.36", platform: "Linux armv81", maxTouchPoints: 5, touchFirst: true, shortSide: 800 })).toBe(true);
  });
  it("stops an iPad that reports itself as a Mac, in either orientation", () => {
    const ipad = { ...desktop, maxTouchPoints: 5, touchFirst: true, shortSide: 1024 };
    expect(isHandheldDevice(ipad)).toBe(true);
    expect(isHandheldDevice({ ...ipad, touchFirst: false })).toBe(true);
  });
  it("stops a touch-only device that hides its identity behind a desktop user agent", () => {
    expect(isHandheldDevice({ ...desktop, platform: "Linux x86_64", userAgent: "Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0", maxTouchPoints: 5, touchFirst: true, shortSide: 800 })).toBe(true);
  });
});
