import { describe, expect, test } from "bun:test";
import { passwordLinkType, validNewPassword } from "../../src/lib/account-rules";

describe("invitation-only account activation", () => {
  test("invitation links open password activation", () => {
    expect(passwordLinkType("#type=invite&access_token=example")).toBe("invite");
  });
  test("recovery links open password recovery", () => {
    expect(passwordLinkType("#type=recovery")).toBe("recovery");
  });
  test("ordinary sign-in is not a password activation link", () => {
    expect(passwordLinkType("#type=signup")).toBeNull();
  });
  test("new passwords require eight characters", () => {
    expect(validNewPassword("1234567", "1234567")).toBe(false);
    expect(validNewPassword("12345678", "12345678")).toBe(true);
  });
  test("password confirmation must match exactly", () => {
    expect(validNewPassword("abcdefgh", "abcdefgi")).toBe(false);
  });
});
