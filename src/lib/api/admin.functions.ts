import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Auth helpers live in a .server.ts file so they never ship to the browser.
async function assertAdmin(token: string) {
  const { assertAdmin: check } = await import("./admin-auth.server");
  await check(token);
}

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().trim().min(3).max(200),
      password: z.string().min(1).max(200),
    }),
  )
  .handler(async ({ data }) => {
    const auth = await import("./admin-auth.server");
    const ip = auth.clientIp();
    await auth.assertLoginAllowed(ip);
    const ok = await auth.checkCredentials(data.email, data.password);
    if (!ok) {
      await auth.recordFailedLogin(ip);
      throw new Error("Invalid email or password");
    }
    return { token: await auth.createSession() };
  });

export const adminLogout = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string().max(200) }))
  .handler(async ({ data }) => {
    const { revokeSession } = await import("./admin-auth.server");
    await revokeSession(data.token);
    return { ok: true };
  });

export const adminListOrders = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string(), limit: z.number().int().min(1).max(5000).optional() }))
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(data.limit ?? 500);
    if (error) throw new Error(error.message);
    return { orders: orders ?? [] };
  });

export const adminUpdateOrderStatus = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      id: z.string().uuid(),
      status: z.enum(["pending", "confirmed", "delivered", "cancelled"]),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("orders")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);

    // Auto-push to Steadfast when order is confirmed (only once)
    let courier: { ok: boolean; consignment_id?: string; tracking_code?: string; error?: string } | null = null;
    if (data.status === "confirmed") {
      const { data: order } = await supabaseAdmin
        .from("orders")
        .select("id, full_name, phone, address, district, total_amount, order_note, consignment_id")
        .eq("id", data.id)
        .maybeSingle();
      if (order && !order.consignment_id) {
        try {
          const { steadfastCreateOrder, normalizeBdPhone } = await import("./steadfast.server");
          const address = [order.address, order.district].filter((s) => s && s !== "N/A").join(", ");
          const resp = await steadfastCreateOrder({
            invoice: `DBX-${String(order.id).slice(0, 8).toUpperCase()}`,
            recipient_name: order.full_name,
            recipient_phone: normalizeBdPhone(order.phone),
            recipient_address: address || order.address,
            cod_amount: Number(order.total_amount) || 0,
            note: order.order_note || undefined,
          });
          const cid = String(resp.consignment.consignment_id);
          const tcode = resp.consignment.tracking_code;
          await supabaseAdmin
            .from("orders")
            .update({
              consignment_id: cid,
              tracking_code: tcode,
              courier_status: resp.consignment.status,
              courier_pushed_at: new Date().toISOString(),
              courier_error: null,
            })
            .eq("id", data.id);
          courier = { ok: true, consignment_id: cid, tracking_code: tcode };
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Unknown error";
          await supabaseAdmin
            .from("orders")
            .update({ courier_error: msg })
            .eq("id", data.id);
          courier = { ok: false, error: msg };
        }
      } else if (order?.consignment_id) {
        courier = { ok: true, consignment_id: order.consignment_id };
      }
    }
    return { ok: true, courier };
  });

export const adminPushToCourier = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string(), id: z.string().uuid() }))
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("id, full_name, phone, address, district, total_amount, order_note, consignment_id")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!order) throw new Error("Order not found");
    if (order.consignment_id) {
      return { ok: true, consignment_id: order.consignment_id, already: true };
    }
    const { steadfastCreateOrder, normalizeBdPhone } = await import("./steadfast.server");
    const address = [order.address, order.district].filter((s) => s && s !== "N/A").join(", ");
    try {
      const resp = await steadfastCreateOrder({
        invoice: `DBX-${String(order.id).slice(0, 8).toUpperCase()}`,
        recipient_name: order.full_name,
        recipient_phone: normalizeBdPhone(order.phone),
        recipient_address: address || order.address,
        cod_amount: Number(order.total_amount) || 0,
        note: order.order_note || undefined,
      });
      const cid = String(resp.consignment.consignment_id);
      await supabaseAdmin
        .from("orders")
        .update({
          consignment_id: cid,
          tracking_code: resp.consignment.tracking_code,
          courier_status: resp.consignment.status,
          courier_pushed_at: new Date().toISOString(),
          courier_error: null,
        })
        .eq("id", data.id);
      return { ok: true, consignment_id: cid, tracking_code: resp.consignment.tracking_code };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      await supabaseAdmin.from("orders").update({ courier_error: msg }).eq("id", data.id);
      throw new Error(msg);
    }
  });


export const adminUpdateSettings = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      product_price: z.number().int().min(0).max(1_000_000),
      delivery_charge: z.number().int().min(0).max(100_000),
      whatsapp_number: z.string().min(6).max(30),
      call_number: z.string().min(6).max(30),
      disclaimer_text: z.string().min(1).max(2000),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("settings")
      .update({
        product_price: data.product_price,
        delivery_charge: data.delivery_charge,
        whatsapp_number: data.whatsapp_number,
        call_number: data.call_number,
        disclaimer_text: data.disclaimer_text,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminUpdateStats = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      happy_customers: z.number().int().min(0).max(10_000_000),
      delivered_orders: z.number().int().min(0).max(10_000_000),
      avg_rating: z.number().min(0).max(5),
      urgency_text: z.string().min(1).max(300),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("stats")
      .update({
        happy_customers: data.happy_customers,
        delivered_orders: data.delivered_orders,
        avg_rating: data.avg_rating,
        urgency_text: data.urgency_text,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListTestimonials = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return { testimonials: rows ?? [] };
  });

export const adminCreateTestimonial = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      name: z.string().trim().min(1).max(100),
      location: z.string().trim().max(100).optional(),
      rating: z.number().int().min(1).max(5),
      text: z.string().trim().min(1).max(1000),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("testimonials").insert({
      name: data.name,
      location: data.location || null,
      rating: data.rating,
      text: data.text,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminUpdateTestimonial = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      id: z.string().uuid(),
      is_active: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("testimonials")
      .update({ is_active: data.is_active })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteTestimonial = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string(), id: z.string().uuid() }))
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("testimonials")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminChangePassword = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        token: z.string(),
        currentPassword: z.string().min(1).max(200),
        newEmail: z.string().trim().email().max(200).optional(),
        newPassword: z.string().min(8).max(200).optional(),
      })
      .refine((d) => d.newEmail || d.newPassword, { message: "Nothing to change" }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const auth = await import("./admin-auth.server");
    if (!(await auth.checkPassword(data.currentPassword))) {
      throw new Error("Current password ভুল");
    }
    if (data.newPassword && auth.isBlockedPassword(data.newPassword)) {
      throw new Error("এই পাসওয়ার্ড ব্যবহার করা যাবে না");
    }
    const update: { admin_username?: string; password_hash?: string; updated_at: string } = {
      updated_at: new Date().toISOString(),
    };
    if (data.newEmail) update.admin_username = data.newEmail.toLowerCase();
    // Only the hash is stored; the legacy plain-text admin_password column is never written.
    if (data.newPassword) update.password_hash = await auth.hashPassword(data.newPassword);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("admin_config").update(update).eq("id", 1);
    if (error) throw new Error(error.message);
    // Log out every other device, then start a fresh session here.
    await auth.revokeAllSessions();
    return { ok: true, token: await auth.createSession() };
  });

export const adminFunnelReport = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      days: z.number().int().min(1).max(90).default(14),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - data.days * 24 * 60 * 60 * 1000).toISOString();
    const FUNNEL = ["view_checkout", "begin_checkout", "checkout_submit"] as const;

    const { data: rows, error } = await supabaseAdmin
      .from("analytics_events")
      .select("event, device, session_id, created_at")
      .in("event", FUNNEL as unknown as string[])
      .gte("created_at", since);
    if (error) throw new Error(error.message);

    type Bucket = Record<(typeof FUNNEL)[number], Set<string>>;
    const mkBucket = (): Bucket => ({
      view_checkout: new Set(),
      begin_checkout: new Set(),
      checkout_submit: new Set(),
    });

    const byDate = new Map<string, Bucket>();
    const byDevice = new Map<string, Bucket>();
    const overall = mkBucket();

    for (const r of rows ?? []) {
      const ev = r.event as (typeof FUNNEL)[number];
      if (!FUNNEL.includes(ev)) continue;
      const sid = r.session_id ?? `row:${r.created_at}`;
      const date = String(r.created_at).slice(0, 10);
      const device = r.device ?? "unknown";

      if (!byDate.has(date)) byDate.set(date, mkBucket());
      if (!byDevice.has(device)) byDevice.set(device, mkBucket());

      byDate.get(date)![ev].add(sid);
      byDevice.get(device)![ev].add(sid);
      overall[ev].add(sid);
    }

    const toRow = (label: string, b: Bucket) => {
      const view = b.view_checkout.size;
      const begin = b.begin_checkout.size;
      const submit = b.checkout_submit.size;
      const pct = (n: number, d: number) => (d > 0 ? +((n / d) * 100).toFixed(1) : 0);
      return {
        label,
        view_checkout: view,
        begin_checkout: begin,
        checkout_submit: submit,
        view_to_begin_pct: pct(begin, view),
        begin_to_submit_pct: pct(submit, begin),
        view_to_submit_pct: pct(submit, view),
        drop_view_to_begin_pct: view > 0 ? +(100 - pct(begin, view)).toFixed(1) : 0,
        drop_begin_to_submit_pct: begin > 0 ? +(100 - pct(submit, begin)).toFixed(1) : 0,
      };
    };

    return {
      overall: toRow("Overall", overall),
      byDate: [...byDate.entries()]
        .sort(([a], [b]) => (a < b ? 1 : -1))
        .map(([d, b]) => toRow(d, b)),
      byDevice: [...byDevice.entries()]
        .sort(([, a], [, b]) => b.view_checkout.size - a.view_checkout.size)
        .map(([d, b]) => toRow(d, b)),
    };
  });

export const adminListAbandoned = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("abandoned_checkouts")
      .select("*")
      .eq("converted", false)
      .order("updated_at", { ascending: false })
      .limit(300);
    if (error) throw new Error(error.message);
    return { rows: rows ?? [] };
  });

export const adminUpdateAbandoned = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      id: z.string().uuid(),
      status: z.enum(["abandoned", "contacted", "not_interested"]),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("abandoned_checkouts")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/**
 * Traffic report: where visitors come from (Google organic, Facebook, direct …),
 * which pages they land on, and how many of those sessions ordered.
 * Built from page_view / view_checkout / checkout_submit events; the source is
 * the first-touch attribution the browser attaches to every event.
 */
export const adminTrafficReport = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      days: z.number().int().min(1).max(90).default(14),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - data.days * 24 * 60 * 60 * 1000).toISOString();

    type Ev = {
      event: string;
      session_id: string | null;
      path: string | null;
      props: Record<string, unknown> | null;
      created_at: string;
    };
    const rows: Ev[] = [];
    const PAGE = 1000;
    for (let from = 0; from < 50_000; from += PAGE) {
      const { data: chunk, error } = await supabaseAdmin
        .from("analytics_events")
        .select("event, session_id, path, props, created_at")
        .in("event", [
          "page_view",
          "view_checkout",
          "checkout_submit",
          "cta_click",
          "experiment_view",
          "callback_request",
        ])
        .gte("created_at", since)
        .order("created_at", { ascending: true })
        .range(from, from + PAGE - 1);
      if (error) throw new Error(error.message);
      rows.push(...((chunk ?? []) as Ev[]));
      if (!chunk || chunk.length < PAGE) break;
    }

    type Sess = {
      source: string;
      medium: string;
      landing: string;
      views: number;
      checkout: boolean;
      ordered: boolean;
      called: boolean;
      whatsapp: boolean;
      callback: boolean;
      wholesale: boolean;
      variant?: string;
      day: string;
    };
    const sessions = new Map<string, Sess>();
    const pageViews = new Map<string, number>();

    for (const r of rows) {
      const sid = r.session_id ?? `row:${r.created_at}`;
      const p = (r.props ?? {}) as Record<string, unknown>;
      let s = sessions.get(sid);
      if (!s) {
        s = {
          source: typeof p.src === "string" ? p.src : "unknown",
          medium: typeof p.src_medium === "string" ? p.src_medium : "unknown",
          landing: typeof p.landing === "string" ? p.landing : r.path ?? "unknown",
          views: 0,
          checkout: false,
          ordered: false,
          called: false,
          whatsapp: false,
          callback: false,
          wholesale: false,
          day: String(r.created_at).slice(0, 10),
        };
        sessions.set(sid, s);
      } else if (s.source === "unknown" && typeof p.src === "string") {
        s.source = p.src;
        s.medium = typeof p.src_medium === "string" ? p.src_medium : s.medium;
        if (typeof p.landing === "string") s.landing = p.landing;
      }
      if (r.event === "page_view") {
        s.views += 1;
        const page = typeof p.page === "string" ? p.page : r.path ?? "unknown";
        pageViews.set(page, (pageViews.get(page) ?? 0) + 1);
      } else if (r.event === "view_checkout") s.checkout = true;
      else if (r.event === "checkout_submit") s.ordered = true;
      else if (r.event === "callback_request") s.callback = true;
      else if (r.event === "experiment_view") {
        if (p.experiment === "callback_v1" && typeof p.variant === "string") s.variant = p.variant;
      } else if (r.event === "cta_click") {
        const blob = `${p.type ?? ""} ${p.href ?? ""} ${p.location ?? ""}`.toLowerCase();
        if (p.type === "wholesale") s.wholesale = true;
        else if (/call|tel:/.test(blob)) s.called = true;
        else if (/whatsapp|wa\.me/.test(blob)) s.whatsapp = true;
      }
    }

    type Agg = {
      label: string;
      sessions: number;
      views: number;
      checkout: number;
      orders: number;
      calls: number;
      whatsapp: number;
      conv_pct: number;
    };
    const group = (key: (s: Sess) => string) => {
      const m = new Map<string, Agg>();
      for (const s of sessions.values()) {
        const k = key(s);
        const a = m.get(k) ?? {
          label: k,
          sessions: 0,
          views: 0,
          checkout: 0,
          orders: 0,
          calls: 0,
          whatsapp: 0,
          conv_pct: 0,
        };
        a.sessions += 1;
        a.views += s.views;
        if (s.checkout) a.checkout += 1;
        if (s.ordered) a.orders += 1;
        if (s.called) a.calls += 1;
        if (s.whatsapp) a.whatsapp += 1;
        m.set(k, a);
      }
      return [...m.values()]
        .map((a) => ({ ...a, conv_pct: a.sessions ? +((a.orders / a.sessions) * 100).toFixed(1) : 0 }))
        .sort((a, b) => b.sessions - a.sessions);
    };

    const all = [...sessions.values()];
    const organic = all.filter((s) => s.medium === "organic");
    const experiment = ["control", "callback"].map((v) => {
      const ss = all.filter((s) => s.variant === v);
      const opened = ss.filter((s) => s.checkout).length;
      const orders = ss.filter((s) => s.ordered).length;
      const callbacks = ss.filter((s) => s.callback).length;
      return {
        variant: v,
        sessions: ss.length,
        opened,
        orders,
        callbacks,
        leads_pct: opened ? +(((orders + callbacks) / opened) * 100).toFixed(1) : 0,
      };
    });
    return {
      totals: {
        sessions: all.length,
        pageViews: [...pageViews.values()].reduce((a, b) => a + b, 0),
        orders: all.filter((s) => s.ordered).length,
        calls: all.filter((s) => s.called).length,
        whatsapp: all.filter((s) => s.whatsapp).length,
        wholesaleClicks: all.filter((s) => s.wholesale).length,
        organicSessions: organic.length,
        organicOrders: organic.filter((s) => s.ordered).length,
      },
      experiment,
      bySource: group((s) => (s.medium && s.medium !== "unknown" ? `${s.source} / ${s.medium}` : s.source)).slice(0, 20),
      byLanding: group((s) => s.landing).slice(0, 25),
      byDay: group((s) => s.day).sort((a, b) => (a.label < b.label ? 1 : -1)),
      topPages: [...pageViews.entries()]
        .map(([page, views]) => ({ page, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 25),
    };
  });

export const adminListWholesale = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("wholesale_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return { rows: rows ?? [] };
  });

export const adminUpdateWholesale = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string(),
      id: z.string().uuid(),
      status: z.enum(["new", "quoted", "ordered", "cancelled"]).optional(),
      admin_note: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const update: { status?: string; admin_note?: string; updated_at: string } = {
      updated_at: new Date().toISOString(),
    };
    if (data.status) update.status = data.status;
    if (data.admin_note !== undefined) update.admin_note = data.admin_note;
    const { error } = await supabaseAdmin.from("wholesale_inquiries").update(update).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
