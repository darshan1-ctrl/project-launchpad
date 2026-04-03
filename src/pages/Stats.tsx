import AppLayout from "@/components/AppLayout";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line } from "recharts";

const weeklyData = [
  { day: "Mon", mins: 45 },
  { day: "Tue", mins: 60 },
  { day: "Wed", mins: 30 },
  { day: "Thu", mins: 90 },
  { day: "Fri", mins: 75 },
  { day: "Sat", mins: 20 },
  { day: "Sun", mins: 0 },
];

const monthlyData = [
  { week: "W1", hours: 8 },
  { week: "W2", hours: 12 },
  { week: "W3", hours: 10 },
  { week: "W4", hours: 15 },
];

const stats = [
  { label: "Total Hours", value: "48h", sub: "This month" },
  { label: "Avg / Day", value: "1.6h", sub: "Last 30 days" },
  { label: "Best Streak", value: "12 days", sub: "Current" },
  { label: "Tasks Done", value: "34", sub: "This month" },
];

const Stats = () => {
  return (
    <AppLayout title="Statistics">
      <div className="px-4 py-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-card border border-border p-4 text-center">
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium">{s.label}</p>
              <p className="text-[10px] text-muted-foreground">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-card border border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Daily Study Time</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} barCategoryGap="25%">
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(v: number) => [`${v} min`, "Study Time"]}
                />
                <Bar dataKey="mins" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-card border border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Monthly Trend</h3>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(v: number) => [`${v}h`, "Hours"]}
                />
                <Line type="monotone" dataKey="hours" stroke="hsl(var(--accent))" strokeWidth={2.5} dot={{ r: 4, fill: "hsl(var(--accent))" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Stats;
