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

export const adminMutationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("access"),
    userId: z.string().uuid(),
    decision: z.enum(["active", "suspended", "revoked"]),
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
