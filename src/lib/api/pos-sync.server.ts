// Server-only: send a confirmed website order to the POS as a pending bill.
// Fail-soft by design — the customer's order is already saved in our own
// orders table; if the POS is unreachable we record the error on the order
// row (pos_sync_*) and the customer still sees success.
//
// Env (Vercel, server only — never exposed to the browser):
//   ONLINE_ORDER_SECRET   same value as on the POS project
//   POS_ONLINE_ORDER_URL  optional, defaults to the live POS endpoint

export type PosSyncOrder = {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  order_note?: string | null;
  items: { key: string; name: string; detail?: string; qty: number; unit_price: number }[];
  delivery_charge: number;
  total_amount: number;
};

export type PosSyncResult =
  | { ok: true; held_bill_id: string; bill_no: string; duplicate: boolean }
  | { ok: false; error: string };

const DEFAULT_POS_URL = "https://vetcare-hdjq.vercel.app/api/online-order";

export async function syncOrderToPos(order: PosSyncOrder): Promise<PosSyncResult> {
  const secret = process.env.ONLINE_ORDER_SECRET;
  if (!secret) return { ok: false, error: "ONLINE_ORDER_SECRET is not configured" };
  const url = process.env.POS_ONLINE_ORDER_URL || DEFAULT_POS_URL;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: "dibedex.com",
        external_ref: order.id,
        customer: { name: order.full_name, phone: order.phone, address: order.address },
        items: order.items.map((it) => ({
          key: it.key,
          name: it.name,
          detail: it.detail ?? null,
          qty: it.qty,
          unit_price: it.unit_price,
        })),
        delivery_charge: order.delivery_charge,
        total: order.total_amount,
        note: order.order_note ?? null,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const json: any = await res.json().catch(() => null);
    if (!res.ok || !json?.held_bill_id) {
      return { ok: false, error: json?.message || `POS responded HTTP ${res.status}` };
    }
    return {
      ok: true,
      held_bill_id: String(json.held_bill_id),
      bill_no: String(json.bill_no ?? ""),
      duplicate: !!json.duplicate,
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "POS sync failed" };
  }
}
