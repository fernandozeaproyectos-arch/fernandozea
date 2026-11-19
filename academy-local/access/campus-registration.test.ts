import { expect, test } from "bun:test";
import { registrationErrorMessage } from "../../src/lib/campus-registration";

test("explains disabled signup and provider email restrictions separately", () => {
  expect(registrationErrorMessage({ code: "signup_disabled", status: 422 })).toContain(
    "no ha habilitado el registro",
  );
  expect(registrationErrorMessage({ code: "email_address_not_authorized", status: 403 })).toContain(
    "restringe los correos",
  );
});

test("distinguishes rate limits, invalid configuration, and failed network requests", () => {
  expect(registrationErrorMessage({ code: "over_email_send_rate_limit", status: 429 })).toContain(
    "límite de correos",
  );
  expect(registrationErrorMessage({ status: 401 })).toContain("REG-CONEXIÓN");
  expect(registrationErrorMessage({ status: 0 })).toContain("Comprueba tu conexión");
});

test("offers a stable reference when the provider error is not recognized", () => {
  expect(registrationErrorMessage({ code: "future_error", status: 500 })).toContain("REG-500");
  expect(registrationErrorMessage({ code: "unexpected_failure", status: 500 })).toContain(
    "REG-SERVICIO",
  );
});
