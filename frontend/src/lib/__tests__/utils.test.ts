import { describe, expect, it } from "vitest";
import {
  cn,
  formatAddressMultiline,
  formatAddressSingleLine,
  formatDurationSeconds,
  getInitials,
  truncateId,
} from "@/lib/utils";
import type { Address } from "@/types/customer";

const SAMPLE_ADDRESS: Address = {
  id: "a1f92c10-6b4e-4d1a-8c3e-100000000001",
  addressType: "SHIPPING",
  streetLine1: "100 Feet Road",
  streetLine2: "Apt 4B",
  city: "Bengaluru",
  state: "Karnataka",
  postalCode: "560038",
  country: "India",
  isDefault: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-02T00:00:00Z",
};

describe("utils", () => {
  it("joins truthy class names", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("computes initials with fallback", () => {
    expect(getInitials("Priya", "Nair")).toBe("PN");
    expect(getInitials("", "")).toBe("SF");
  });

  it("formats countdown seconds as MM:SS and clamps negatives", () => {
    expect(formatDurationSeconds(905)).toBe("15:05");
    expect(formatDurationSeconds(-12)).toBe("00:00");
  });

  it("formats addresses with and without streetLine2", () => {
    expect(formatAddressMultiline(SAMPLE_ADDRESS)).toEqual([
      "100 Feet Road",
      "Apt 4B",
      "Bengaluru, Karnataka 560038",
      "India",
    ]);
    expect(
      formatAddressSingleLine({ ...SAMPLE_ADDRESS, streetLine2: null }),
    ).toBe("100 Feet Road, Bengaluru, Karnataka 560038, India");
  });

  it("truncates long UUIDs while keeping short strings intact", () => {
    expect(truncateId("short")).toBe("short");
    expect(truncateId(SAMPLE_ADDRESS.id)).toBe("a1f92c10…0001");
  });
});
