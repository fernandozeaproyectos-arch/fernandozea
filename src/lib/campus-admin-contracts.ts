import { z } from "zod";

export const responseTypes = ["original", "text", "yes-no", "scale"] as const;
export type ResponseType = (typeof responseTypes)[number];

export const questionEditSchema = z.object({
  unit_id: z.string().min(1).max(100),
  field_key: z.string().min(1).max(180),
  label: z.string().trim().min(1).max(1000),
  response_type: z.enum(responseTypes),
  hidden: z.boolean(),
});
export type QuestionEdit = z.infer<typeof questionEditSchema>;

// Reserved integer key for the section title in the existing reading edits table.
export const sectionTitleIndex = 2147483647;
export const deletedSectionIndex = 2147483646;
export const sectionOrderIndex = 2147483645;
export const sectionOrderUnit = "@section-order";
export const sectionTitleMaxLength = 240;
// A separate row lets restoring a hidden block retain its last edited text.
export const hiddenBlockOffset = 1073741824;

export const readingEditSchema = z.object({
  unit_id: z.string().min(1).max(100),
  block_index: z.number().int().nonnegative().max(sectionTitleIndex),
  body: z.string().trim().min(1).max(12000),
});
export type ReadingEdit = z.infer<typeof readingEditSchema>;
export type ReadingCatalog = {
  source: string;
  units: {
    id: string;
    title: string;
    blocks: {
      index: number;
      kind: "heading" | "paragraph" | "prompt";
      original: string;
      edited?: string;
      hidden?: boolean;
    }[];
  }[];
};

export const adminMutationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("access"),
    userId: z.string().uuid(),
    decision: z.enum(["active", "suspended", "revoked"]),
  }),
  z.object({
    action: z.literal("section-order"),
    source: z.string().min(1).max(128),
    unitIds: z.array(z.string().min(1).max(100)).min(1).max(100),
  }),
  z.object({
    action: z.literal("reading"),
    source: z.string().min(1).max(128),
    edit: readingEditSchema,
    reset: z.boolean(),
    hidden: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("question"),
    source: z.string().min(1).max(128),
    question: questionEditSchema,
    reset: z.boolean(),
  }),
]);

export type AdminMutation = z.infer<typeof adminMutationSchema>;
export type Applicant = {
  id: string;
  email: string;
  full_name: string;
  confirmed: boolean;
  registered_at: string;
  status: "pending" | "active" | "suspended" | "revoked" | "scheduled" | "expired";
};
