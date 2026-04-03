import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip } from "recharts";

const data = [
  { day: "Mon", mins: 45 },
  { day: "Tue", mins: 60 },
  { day: "Wed", mins: 30 },
  { day: "Thu", mins: 90 },
  { day: "Fri", mins: 75 },
  { day: "Sat", mins: 0 },
  { day: "Sun", mins: 0 },
];

const MiniStudyChart = () => {
  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <h3 className="text-sm font-semibold mb-3">This Week</h3>
      <div className="h-28">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap="30%">
            <XAxis
              dataKey="day"
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(value: number) => [`${value} min`, "Study Time"]}
            />
            <Bar dataKey="mins" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MiniStudyChart;
