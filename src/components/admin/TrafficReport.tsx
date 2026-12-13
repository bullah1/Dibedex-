import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminTrafficReport } from "@/lib/api/admin.functions";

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
type Report = {
  totals: {
    sessions: number;
    pageViews: number;
    orders: number;
    calls: number;
    whatsapp: number;
    wholesaleClicks: number;
    organicSessions: number;
    organicOrders: number;
  };
  experiment: { variant: string; sessions: number; opened: number; orders: number; callbacks: number; leads_pct: number }[];
  bySource: Agg[];
  byLanding: Agg[];
  byDay: Agg[];
  topPages: { page: string; views: number }[];
};

export function TrafficReport({ token }: { token: string }) {
  const fetchReport = useServerFn(adminTrafficReport);
  const [days, setDays] = useState(14);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchReport({ data: { token, days } });
      setReport(res as Report);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, days]);

  const Stat = ({
    title,
    value,
    hint,
  }: {
    title: string;
    value: number | string;
    hint?: string;
  }) => (
    <div className="rounded-xl border bg-card p-4">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{title}</div>
      <div className="mt-1 text-2xl font-semibold">
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );

  const aggTable = (rows: Agg[], first: string) => (
    <div className="overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{first}</TableHead>
            <TableHead className="text-right">Visitors</TableHead>
            <TableHead className="text-right">Page views</TableHead>
            <TableHead className="text-right">Checkout দেখেছে</TableHead>
            <TableHead className="text-right">অর্ডার</TableHead>
            <TableHead className="text-right">কল</TableHead>
            <TableHead className="text-right">WhatsApp</TableHead>
            <TableHead className="text-right">Conv %</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-sm text-muted-foreground">
                এখনো কোনো ডেটা নেই।
              </TableCell>
            </TableRow>
          ) : (
            rows.map((r) => (
              <TableRow key={r.label}>
                <TableCell className="max-w-[320px] truncate font-medium" title={r.label}>
                  {r.label}
                </TableCell>
                <TableCell className="text-right">{r.sessions}</TableCell>
                <TableCell className="text-right">{r.views}</TableCell>
                <TableCell className="text-right">{r.checkout}</TableCell>
                <TableCell className="text-right font-semibold">{r.orders}</TableCell>
                <TableCell className="text-right">{r.calls}</TableCell>
                <TableCell className="text-right">{r.whatsapp}</TableCell>
                <TableCell className="text-right">{r.conv_pct}%</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );

  const t = report?.totals;
  const organicShare = t && t.sessions ? Math.round((t.organicSessions / t.sessions) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Traffic Sources</h2>
          <p className="text-sm text-muted-foreground">
            ভিজিটর কোথা থেকে আসছে (Google, Facebook, Direct…), কোন পেজে ঢুকছে, আর কতজন অর্ডার করছে
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(days)} onValueChange={(v) => setDays(Number(v))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Last 24h</SelectItem>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="14">Last 14 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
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

      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {report && t && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat title="মোট ভিজিটর" value={t.sessions} />
            <Stat title="Page views" value={t.pageViews} />
            <Stat
              title="SEO (Organic) ভিজিটর"
              value={t.organicSessions}
              hint={`মোটের ${organicShare}%`}
            />
            <Stat title="SEO থেকে অর্ডার" value={t.organicOrders} hint={`মোট অর্ডার ${t.orders}`} />
            <Stat title="কল বাটনে ক্লিক" value={t.calls} hint="ফোনে অর্ডার করতে চেয়েছে" />
            <Stat title="WhatsApp ক্লিক" value={t.whatsapp} />
            <Stat title="পাইকারি বাটনে ক্লিক" value={t.wholesaleClicks} hint="homepage-এর পাইকারি অংশ থেকে" />
          </div>

                    <div className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              A/B test: "শুধু নম্বর দিন" কলব্যাক অপশন
            </h3>
            <div className="overflow-x-auto rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>দল</TableHead>
                    <TableHead className="text-right">ভিজিটর</TableHead>
                    <TableHead className="text-right">ফর্ম খুলেছে</TableHead>
                    <TableHead className="text-right">অর্ডার</TableHead>
                    <TableHead className="text-right">কলব্যাক</TableHead>
                    <TableHead className="text-right">ফর্ম খুলে অর্ডার/কলব্যাক %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.experiment.map((e) => (
                    <TableRow key={e.variant}>
                      <TableCell className="font-medium">
                        {e.variant === "callback" ? "নতুন (কলব্যাক অপশন আছে)" : "আগের মতো"}
                      </TableCell>
                      <TableCell className="text-right">{e.sessions}</TableCell>
                      <TableCell className="text-right">{e.opened}</TableCell>
                      <TableCell className="text-right">{e.orders}</TableCell>
                      <TableCell className="text-right">{e.callbacks}</TableCell>
                      <TableCell className="text-right font-semibold">{e.leads_pct}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="text-xs text-muted-foreground">
              দুই দলেই অন্তত ১০০ জন ফর্ম খোলার পর তুলনা করুন — এর আগে পার্থক্য কাকতালীয় হতে পারে।
            </p>
          </div>

<div className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Source অনুযায়ী
            </h3>
            {aggTable(report.bySource, "Source / Medium")}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Landing page অনুযায়ী
            </h3>
            {aggTable(report.byLanding, "Landing page")}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                সবচেয়ে বেশি দেখা পেজ
              </h3>
              <div className="overflow-x-auto rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page</TableHead>
                      <TableHead className="text-right">Views</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.topPages.map((p) => (
                      <TableRow key={p.page}>
                        <TableCell className="max-w-[260px] truncate" title={p.page}>
                          {p.page}
                        </TableCell>
                        <TableCell className="text-right">{p.views}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                দিন অনুযায়ী
              </h3>
              {aggTable(report.byDay, "Date")}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            নোট: এই tracking চালু হওয়ার আগের ভিজিটরদের source "unknown" দেখাবে। Search keyword দেখতে
            Google Search Console লাগবে।
          </p>
        </>
      )}
    </div>
  );
}
