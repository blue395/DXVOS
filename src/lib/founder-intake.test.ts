import { describe, expect, it } from "vitest";
import {
  SubmissionSchema,
  formTimingOk,
  founderFirstName,
  founderTemplateKey,
  matchExistingVenture,
  raiseInPounds,
  submissionLimitError,
  webAddress,
} from "./founder-intake";

const valid = {
  companyName: "Acme Health",
  founderNames: "Jane Doe & John Smith",
  email: "Jane@Acme.com ",
  pitch: "Repeat prescriptions for independent pharmacies",
  sector: "Healthtech",
  companyStage: "Pre-Seed",
  raiseAmountGbp: "250000",
  website: "https://acme.example",
  linkedinUrl: "",
  heardFrom: "",
  diversityThemes: ["Female Founder", "Prefer not to say"],
  privacyConsent: true,
  diversityConsent: true,
  fileName: "Acme deck.pdf",
  fileSize: 1000,
};

describe("founder submission form", () => {
  it("accepts a good submission and tidies it", () => {
    const r = SubmissionSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({ email: "jane@acme.com", raiseAmountGbp: 250000, linkedinUrl: null, diversityThemes: ["Female Founder"] });
  });
  it('keeps an "Other" answer in the founder\'s own words', () => {
    const r = SubmissionSchema.parse({ ...valid, diversityThemes: ["Experienced Care", "Other"], diversityOther: "  Refugee " });
    expect(r.diversityThemes).toEqual(["Experienced Care", "Refugee"]);
    expect(r).not.toHaveProperty("diversityOther");
    expect(SubmissionSchema.parse({ ...valid, diversityConsent: false, diversityOther: "Refugee" }).diversityThemes).toEqual([]);
    expect(SubmissionSchema.safeParse({ ...valid, diversityOther: "x".repeat(61) }).success).toBe(false);
  });

  it("refuses web addresses in the name fields (they go into emails)", () => {
    expect(SubmissionSchema.safeParse({ ...valid, companyName: "Acme https://evil.example" }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, companyName: "[Click](evil)" }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, founderNames: "Jane www.evil.example" }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, companyName: "Acme.io Ltd" }).success).toBe(true);
  });

  it("only takes a sector from DXV's list", () => {
    expect(SubmissionSchema.safeParse({ ...valid, sector: "Health Tech" }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, sector: "Impact" }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, sector: "Fintech" }).success).toBe(true);
  });

  it("only keeps diversity answers with consent", () => {
    expect(SubmissionSchema.parse({ ...valid, diversityConsent: false }).diversityThemes).toEqual([]);
  });
  it("needs privacy consent, a PDF and a real website address", () => {
    expect(SubmissionSchema.safeParse({ ...valid, privacyConsent: false }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, fileName: "deck.pptx" }).success).toBe(false);
    expect(SubmissionSchema.safeParse({ ...valid, website: "acme" }).success).toBe(false);
  });
});

describe("founder submission rules", () => {
  it("limits spam", () => {
    expect(submissionLimitError({ fromIpLastHour: 0, fromEmailLastDay: 0, totalLastDay: 0 })).toBeNull();
    expect(submissionLimitError({ fromIpLastHour: 5, fromEmailLastDay: 0, totalLastDay: 0 })).toMatch(/try again later/);
    expect(submissionLimitError({ fromIpLastHour: 0, fromEmailLastDay: 3, totalLastDay: 0 })).toMatch(/already received/);
  });
  it("catches instant (bot) and stale submissions", () => {
    expect(formTimingOk(0, 1_000)).toBe(false);
    expect(formTimingOk(0, 60_000)).toBe(true);
    expect(formTimingOk(0, 13 * 3_600_000)).toBe(false);
  });
  it("greets the first founder by first name", () => {
    expect(founderFirstName("Jane Doe & John Smith")).toBe("Jane");
    expect(founderFirstName("Amara Okafor, Priya Shah")).toBe("Amara");
    expect(founderFirstName("")).toBe("there");
  });
  it("adds a resubmitted deck to the live deal, and links back to a declined one", () => {
    const vs = [
      { id: "old", name: "Acme Health Ltd", currentStage: "PASSED" as const, createdAt: new Date("2025-01-01") },
      { id: "other", name: "Other Co", currentStage: "SUBMITTED" as const, createdAt: new Date("2026-01-01") },
    ];
    expect(matchExistingVenture("Acme Health", vs)).toEqual({ mode: "previously-declined", ventureId: "old" });
    expect(matchExistingVenture("other co.", vs)).toEqual({ mode: "resubmission", ventureId: "other" });
    expect(matchExistingVenture("Brand New", vs)).toEqual({ mode: "new" });
  });
  it("answers declines with the decline template", () => {
    expect(founderTemplateKey("PASSED")).toBe("founder-decline");
    expect(founderTemplateKey("PARTNER_REVIEW")).toBe("founder-progress");
  });
});

describe("answers as founders really type them", () => {
  it("adds https:// to a bare web address and treats 'n/a' as blank", () => {
    expect(webAddress(" www.acme.com ")).toBe("https://www.acme.com");
    expect(webAddress("linkedin.com/in/amara")).toBe("https://linkedin.com/in/amara");
    expect(webAddress("http://acme.com")).toBe("http://acme.com");
    expect(webAddress("N/A")).toBe("");
  });

  it("reads a raise written with £, commas, k or m", () => {
    for (const [typed, pounds] of [
      ["250,000", 250_000],
      ["£250k", 250_000],
      ["1.5m", 1_500_000],
      ["GBP 300000", 300_000],
      ["£2 million", 2_000_000],
    ] as const) {
      expect(raiseInPounds(typed)).toBe(pounds);
    }
    expect(raiseInPounds("250-300k")).toBe("250-300k");
  });
});
