import { describe, it, expect } from "vitest";
import { z } from "zod";

const registrationSchema = z.object({
  first_name: z.string().min(1, "Prénom requis"),
  last_name: z.string().min(1, "Nom requis"),
  email: z.string().email("Email invalide"),
  password: z.string().min(12, "12 caractères minimum"),
  birth_date: z.string().min(1, "Date de naissance requise"),
  consent_rgpd: z.literal(true, { errorMap: () => ({ message: "Consentement RGPD requis" }) }),
  consent_charter: z.literal(true, { errorMap: () => ({ message: "Acceptation charte requise" }) }),
});

describe("Registration form validation", () => {
  it("accepts valid registration data", () => {
    const result = registrationSchema.safeParse({
      first_name: "Marie",
      last_name: "Dupont",
      email: "marie@example.com",
      password: "MotDePasse123!",
      birth_date: "1990-05-15",
      consent_rgpd: true,
      consent_charter: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects password shorter than 12 chars", () => {
    const result = registrationSchema.safeParse({
      first_name: "Marie",
      last_name: "Dupont",
      email: "marie@example.com",
      password: "court",
      birth_date: "1990-05-15",
      consent_rgpd: true,
      consent_charter: true,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("12 caractères minimum");
    }
  });

  it("rejects invalid email", () => {
    const result = registrationSchema.safeParse({
      first_name: "Marie",
      last_name: "Dupont",
      email: "not-an-email",
      password: "MotDePasse123!",
      birth_date: "1990-05-15",
      consent_rgpd: true,
      consent_charter: true,
    });
    expect(result.success).toBe(false);
  });

  it("requires both consents", () => {
    const result = registrationSchema.safeParse({
      first_name: "Marie",
      last_name: "Dupont",
      email: "marie@example.com",
      password: "MotDePasse123!",
      birth_date: "1990-05-15",
      consent_rgpd: false,
      consent_charter: true,
    });
    expect(result.success).toBe(false);
  });
});
