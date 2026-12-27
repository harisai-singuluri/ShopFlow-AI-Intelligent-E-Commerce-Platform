import { describe, expect, it } from "vitest";
import {
  evaluatePasswordStrength,
  validateAddressForm,
  validateLoginForm,
  validateProfileUpdateForm,
  validateRegistrationForm,
} from "@/lib/validation";

describe("validateLoginForm", () => {
  it("requires email and password", () => {
    const errors = validateLoginForm({ email: "   ", password: "" });
    expect(errors.email).toBe("Email is required");
    expect(errors.password).toBe("Password is required");
  });

  it("rejects malformed email addresses", () => {
    const errors = validateLoginForm({
      email: "not-an-email",
      password: "Password123!",
    });
    expect(errors.email).toBe("Email must be valid");
    expect(errors.password).toBeUndefined();
  });

  it("accepts valid credentials", () => {
    const errors = validateLoginForm({
      email: "priya@example.com",
      password: "StrongPass@2026",
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});

describe("validateRegistrationForm", () => {
  it("enforces password length between 8 and 128 characters", () => {
    const tooShort = validateRegistrationForm({
      firstName: "Priya",
      lastName: "Nair",
      email: "priya@example.com",
      password: "short",
    });
    expect(tooShort.password).toBe("Password must be between 8 and 128 characters");
  });

  it("matches backend phone number pattern", () => {
    const invalid = validateRegistrationForm({
      firstName: "Priya",
      lastName: "Nair",
      email: "priya@example.com",
      phoneNumber: "abc-invalid",
      password: "StrongPass@2026",
    });
    expect(invalid.phoneNumber).toBe("Phone number format is invalid");

    const valid = validateRegistrationForm({
      firstName: "Priya",
      lastName: "Nair",
      email: "priya@example.com",
      phoneNumber: "+91-9845012345",
      password: "StrongPass@2026",
    });
    expect(valid.phoneNumber).toBeUndefined();
  });
});

describe("validateProfileUpdateForm", () => {
  it("allows empty phone number while requiring first and last name", () => {
    const valid = validateProfileUpdateForm({
      firstName: "Priya",
      lastName: "Nair",
      phoneNumber: "",
    });
    expect(Object.keys(valid)).toHaveLength(0);

    const missing = validateProfileUpdateForm({
      firstName: " ",
      lastName: "",
      phoneNumber: "",
    });
    expect(missing.firstName).toBe("First name is required");
    expect(missing.lastName).toBe("Last name is required");
  });
});

describe("validateAddressForm", () => {
  it("flags all required fields when blank", () => {
    const errors = validateAddressForm({
      streetLine1: "",
      streetLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    });
    expect(errors.streetLine1).toBe("Street line 1 is required");
    expect(errors.city).toBe("City is required");
    expect(errors.state).toBe("State is required");
    expect(errors.postalCode).toBe("Postal code is required");
    expect(errors.country).toBe("Country is required");
    expect(errors.streetLine2).toBeUndefined();
  });

  it("accepts a complete valid address", () => {
    const errors = validateAddressForm({
      addressType: "SHIPPING",
      streetLine1: "100 Feet Road, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      postalCode: "560038",
      country: "India",
      isDefault: true,
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});

describe("evaluatePasswordStrength", () => {
  it("scores empty, weak, and strong passwords accurately", () => {
    expect(evaluatePasswordStrength("").score).toBe(0);
    expect(evaluatePasswordStrength("abc").label).toBe("Weak");
    expect(evaluatePasswordStrength("Str0ng!Pass#2026").label).toBe("Strong");
    expect(evaluatePasswordStrength("Str0ng!Pass#2026").score).toBe(4);
  });
});
