import { expect, test } from "bun:test";
import { readParticipantProfile } from "../../src/lib/academy-profile";

test("keeps saved profile fields across courses and reuses earlier worksheet answers", () => {
  const profile = readParticipantProfile(
    {
      "intro-2:b1": "Nombre anterior",
      "intro-2:c683b51a4c9fd965:3": "22",
      "intro-2:b4": "Certamen anterior",
      "perfil-participante:nombre": "Nombre editado",
      "perfil-participante:certamen": "",
    },
    "Nombre de registro",
  );
  expect(profile.nombre).toBe("Nombre editado");
  expect(profile.edad).toBe("22");
  expect(profile.certamen).toBe("");
});
