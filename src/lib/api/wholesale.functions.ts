import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const RATE_WINDOW_MIN = 30;
const RATE_MAX = 3;

const WholesaleInput = z.object({
  business_name: z.string().trim().min(2).max(150),
  contact_name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .max(20)
    .transform((v) => v.replace(/[\s\-().]/g, "").replace(/^\+?88/, ""))
    .pipe(z.string().regex(/^01[3-9]\d{8}$/)),
  location: z.string().trim().min(2).max(300),
  quantity: z.number().int().min(1).max(1_000_000),
  note: z.string().trim().max(1000).optional(),
  source: z.string().trim().max(120).optional(),
  // Honeypot — real visitors never fill this.
  website: z.string().max(200).optional(),
});

/** Public: a pharmacy / dealer asks for a wholesale quote. */
export const submitWholesaleInquiry = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => WholesaleInput.parse(data))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const since = new Date(Date.now() - RATE_WINDOW_MIN * 60_000).toISOString();
    const { count } = await supabaseAdmin
      .from("wholesale_inquiries")
      .select("id", { count: "exact", head: true })
      .eq("phone", data.phone)
      .gte("created_at", since);
    if ((count ?? 0) >= RATE_MAX) throw new Error("RATE_LIMITED");

    const { error } = await supabaseAdmin.from("wholesale_inquiries").insert({
      business_name: data.business_name,
      contact_name: data.contact_name,
      phone: data.phone,
      location: data.location,
      quantity: data.quantity,
      note: data.note || null,
      source: data.source || null,
    });
    if (error) {
      console.error("[wholesale]", error.message);
      throw new Error("SUBMIT_FAILED");
    }
    return { ok: true as const };
  });
