import { Copy, MessageCircle, Phone, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export type OrderDetail = {
  id: string;
  full_name: string;
  phone: string;
  district: string;
  address: string;
  quantity: number;
  payment_method: string;
  product_name: string;
  product_price: number;
  delivery_charge: number;
  total_amount: number;
  status: string;
  order_note: string | null;
  created_at: string;
  consignment_id?: string | null;
  tracking_code?: string | null;
  courier_status?: string | null;
  courier_error?: string | null;
  customer_type?: string | null;
  business_name?: string | null;
  items?: { key: string; name: string; detail: string; qty: number; unit_price: number; total: number }[];
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Bangladeshi number → international form for wa.me links (01XXXXXXXXX → 8801XXXXXXXXX). */
function waNumber(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) return `88${d}`;
  return d;
}

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} কপি হয়েছে`);
  } catch {
    toast.error("কপি করা যায়নি");
  }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-sm">{children}</div>
    </div>
  );
}

export function OrderDetailSheet({
  order,
  onOpenChange,
  onStatusChange,
}: {
  order: OrderDetail | null;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  const o = order;
  const lines =
    o && Array.isArray(o.items) && o.items.length > 0
      ? o.items
      : o
        ? [
            {
              key: "main",
              name: o.product_name,
              detail: "",
              qty: o.quantity,
              unit_price: o.product_price,
              total: o.product_price * o.quantity,
            },
          ]
        : [];
  const subtotal = lines.reduce((s, l) => s + (l.total ?? 0), 0);
  const district = o && o.district && o.district !== "N/A" ? o.district : "";
  const fullAddress = o ? [o.address, district].filter(Boolean).join(", ") : "";
  const courierText = o
    ? [
        `নাম: ${o.full_name}`,
        `ফোন: ${o.phone}`,
        `ঠিকানা: ${fullAddress}`,
        `পণ্য: ${lines.map((l) => `${l.name}${l.detail ? ` (${l.detail})` : ""} ×${l.qty}`).join(", ")}`,
        `মোট (COD): ৳${o.total_amount}`,
        o.order_note ? `নোট: ${o.order_note}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return (
    <Sheet open={!!o} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        {o && (
          <>
            <SheetHeader className="text-left">
              <SheetTitle>অর্ডার ডিটেইলস</SheetTitle>
              <p className="text-xs text-muted-foreground">
                {new Date(o.created_at).toLocaleString("en-GB")} · #{o.id.slice(0, 8)}
              </p>
            </SheetHeader>

            <div className="mt-5 space-y-5">
              {/* Status */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase">
                    {o.payment_method}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      o.customer_type === "wholesale" ? "bg-violet-100 text-violet-800" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {o.customer_type === "wholesale" ? "পাইকারি" : "খুচরা"}
                  </span>
                </div>
                <Select value={o.status} onValueChange={(v) => onStatusChange(o.id, v)}>
                  <SelectTrigger className="h-9 w-[140px]" aria-label="Order status">
                    <SelectValue>{STATUS_LABEL[o.status] ?? o.status}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Customer */}
              <section className="space-y-3 rounded-xl border border-border p-4">
                <Field label="কাস্টমার">
                  <span className="font-semibold">{o.full_name}</span>
                  {o.business_name && <span className="text-muted-foreground"> · {o.business_name}</span>}
                </Field>
                <Field label="ফোন">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium tabular-nums">{o.phone}</span>
                    <Button asChild size="sm" variant="outline" className="h-7 px-2">
                      <a href={`tel:${o.phone}`}>
                        <Phone className="mr-1 h-3.5 w-3.5" /> কল
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="h-7 px-2">
                      <a href={`https://wa.me/${waNumber(o.phone)}`} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="mr-1 h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </Button>
                  </div>
                </Field>
                <Field label="ঠিকানা">
                  <div className="whitespace-pre-wrap break-words">{fullAddress}</div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-1 h-7 px-2 text-xs"
                    onClick={() => copy(fullAddress, "ঠিকানা")}
                  >
                    <Copy className="mr-1 h-3.5 w-3.5" /> ঠিকানা কপি
                  </Button>
                </Field>
                {o.order_note && (
                  <Field label="কাস্টমারের নোট">
                    <div className="whitespace-pre-wrap break-words rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
                      {o.order_note}
                    </div>
                  </Field>
                )}
              </section>

              {/* Items */}
              <section className="rounded-xl border border-border p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">পণ্য</div>
                <ul className="mt-2 space-y-2">
                  {lines.map((l) => (
                    <li key={l.key} className="flex items-start justify-between gap-3 text-sm">
                      <span className="min-w-0">
                        <span className="font-medium">{l.name}</span>
                        {l.detail && <span className="block text-xs text-muted-foreground">{l.detail}</span>}
                        <span className="block text-xs text-muted-foreground">
                          ৳{l.unit_price} × {l.qty}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium tabular-nums">৳{l.total}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="tabular-nums">৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="tabular-nums">৳{o.delivery_charge}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold">
                    <span>মোট</span>
                    <span className="tabular-nums">৳{o.total_amount}</span>
                  </div>
                </div>
              </section>

              {/* Courier */}
              <section className="space-y-2 rounded-xl border border-border p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <Truck className="h-3.5 w-3.5" /> কুরিয়ার (Steadfast)
                </div>
                {o.consignment_id ? (
                  <div className="space-y-1 text-sm">
                    <div>
                      CID: <span className="font-medium tabular-nums">{o.consignment_id}</span>
                    </div>
                    {o.tracking_code && (
                      <div>
                        Tracking: <span className="font-medium">{o.tracking_code}</span>
                      </div>
                    )}
                    {o.courier_status && <div className="text-muted-foreground">Status: {o.courier_status}</div>}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">এখনো কুরিয়ারে পাঠানো হয়নি</div>
                )}
                {o.courier_error && (
                  <div className="whitespace-pre-wrap break-words rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                    {o.courier_error}
                  </div>
                )}
              </section>

              <Button className="w-full" variant="secondary" onClick={() => copy(courierText, "কুরিয়ারের তথ্য")}>
                <Copy className="mr-2 h-4 w-4" /> কুরিয়ারের জন্য সব তথ্য কপি
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
