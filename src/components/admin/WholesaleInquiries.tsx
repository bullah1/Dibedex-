import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminListWholesale, adminUpdateWholesale } from "@/lib/api/admin.functions";

type Row = {
  id: string;
  business_name: string;
  contact_name: string;
  phone: string;
  location: string;
  quantity: number;
  note: string | null;
  status: string;
  admin_note: string | null;
  source: string | null;
  created_at: string;
};

const STATUS: Record<string, { label: string; cls: string }> = {
  new: { label: "নতুন", cls: "bg-amber-100 text-amber-800" },
  quoted: { label: "দাম জানানো হয়েছে", cls: "bg-blue-100 text-blue-800" },
  ordered: { label: "অর্ডার হয়েছে", cls: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "বাতিল", cls: "bg-zinc-200 text-zinc-700" },
};

export function WholesaleInquiries({ token }: { token: string }) {
  const list = useServerFn(adminListWholesale);
  const update = useServerFn(adminUpdateWholesale);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const res = await list({ data: { token } });
      setRows(res.rows as Row[]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const setStatus = async (id: string, status: string) => {
    const prev = rows;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    try {
      await update({
        data: { token, id, status: status as "new" | "quoted" | "ordered" | "cancelled" },
      });
    } catch (e) {
      setRows(prev);
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  const saveNote = async (id: string, admin_note: string) => {
    try {
      await update({ data: { token, id, admin_note } });
      setRows((r) => r.map((x) => (x.id === id ? { ...x, admin_note } : x)));
      toast.success("নোট সেভ হয়েছে");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    }
  };

  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  const count = (s: string) => rows.filter((r) => r.status === s).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">পাইকারি জিজ্ঞাসা (Wholesale)</h2>
          <p className="text-sm text-muted-foreground">
            /wholesale পেজ থেকে আসা ফার্মেসি ও ডিলারদের জিজ্ঞাসা — নতুন {count("new")} · দাম জানানো{" "}
            {count("quoted")} · অর্ডার {count("ordered")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব ({rows.length})</SelectItem>
              {Object.entries(STATUS).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label} ({count(k)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
          {loading ? "লোড হচ্ছে…" : "এখনো কোনো পাইকারি জিজ্ঞাসা নেই।"}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((r) => {
            const st = STATUS[r.status] ?? STATUS.new;
            const wa = `https://wa.me/88${r.phone}?text=${encodeURIComponent(
              `আসসালামু আলাইকুম, ${r.contact_name}। Dibedex পাইকারি (${r.quantity} পিস) নিয়ে যোগাযোগ করছি।`,
            )}`;
            return (
              <div key={r.id} className="rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{r.business_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {r.contact_name} · {r.location}
                    </div>
                  </div>
                  <Badge className={st.cls}>{st.label}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                  <span>
                    পরিমাণ:{" "}
                    <span className="text-base font-semibold">
                      {r.quantity.toLocaleString()} পিস
                    </span>
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(r.created_at).toLocaleString("en-GB")}
                  </span>
                  {r.source && (
                    <span className="text-xs text-muted-foreground">উৎস: {r.source}</span>
                  )}
                </div>
                {r.note && <p className="mt-2 rounded-lg bg-muted p-2 text-sm">{r.note}</p>}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${r.phone}`}>
                      <Phone className="mr-1.5 h-4 w-4" /> {r.phone}
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={wa} target="_blank" rel="noreferrer">
                      <MessageCircle className="mr-1.5 h-4 w-4 text-[#25D366]" /> WhatsApp
                    </a>
                  </Button>
                  <Select value={r.status} onValueChange={(v) => setStatus(r.id, v)}>
                    <SelectTrigger className="h-9 w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS).map(([k, v]) => (
                        <SelectItem key={k} value={k}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <textarea
                  defaultValue={r.admin_note ?? ""}
                  placeholder="নিজের নোট (কত দাম বলা হলো ইত্যাদি) — বাইরে ক্লিক করলে সেভ হবে"
                  maxLength={1000}
                  rows={2}
                  onBlur={(e) => {
                    if ((e.target.value ?? "") !== (r.admin_note ?? ""))
                      saveNote(r.id, e.target.value);
                  }}
                  className="mt-3 w-full rounded-lg border bg-background p-2 text-sm"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
