import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAllStudySessions, useTasks, useHabitsWithCompletions, calcTotalStudyMinutes, calcCompletedSessions, calcAvgProductivity, calcSubjectDistribution, calcDailyStudyData, calcStreak, type TimePeriod } from "@/hooks/useAnalytics";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { format, parseISO, subDays, startOfWeek } from "date-fns";
import { TrendingUp, TrendingDown, Clock, Zap, Target, Flame, CheckCircle, Award, Calendar, Download, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PERIOD_OPTIONS: { label: string; value: TimePeriod }[] = [
  { label: "7D", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Year", value: "year" },
];

const PIE_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--warning))",
  "hsl(var(--destructive))",
  "hsl(215, 60%, 60%)",
  "hsl(280, 60%, 60%)",
  "hsl(340, 60%, 60%)",
  "hsl(40, 60%, 50%)",
];

const ACHIEVEMENTS = [
  { id: "first_session", label: "First Session", icon: Zap, requirement: 1 },
  { id: "ten_sessions", label: "10 Sessions", icon: Target, requirement: 10 },
  { id: "streak_7", label: "7-Day Streak", icon: Flame, requirement: 7 },
  { id: "streak_30", label: "30-Day Streak", icon: Flame, requirement: 30 },
  { id: "hour_100", label: "100 Hours", icon: Clock, requirement: 6000 },
  { id: "tasks_50", label: "50 Tasks Done", icon: CheckCircle, requirement: 50 },
];

function formatDuration(mins: number) {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function getPeriodDays(period: TimePeriod) {
  switch (period) {
    case "day": return 7;
    case "week": return 7;
    case "month": return 30;
    case "year": return 365;
  }
}

const Stats = () => {
  const [period, setPeriod] = useState<TimePeriod>("week");
  const { toast } = useToast();
  const { data: allSessions, isLoading: sessionsLoading } = useAllStudySessions();
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: habitsData } = useHabitsWithCompletions();

  const isLoading = sessionsLoading || tasksLoading;

  // Filter sessions by period
  const now = new Date();
  const daysBack = getPeriodDays(period);
  const periodStart = subDays(now, daysBack);
  const sessions = (allSessions || []).filter(
    (s) => new Date(s.started_at) >= periodStart
  );
  const prevPeriodStart = subDays(periodStart, daysBack);
  const prevSessions = (allSessions || []).filter(
    (s) => new Date(s.started_at) >= prevPeriodStart && new Date(s.started_at) < periodStart
  );

  const totalMins = calcTotalStudyMinutes(sessions);
  const prevTotalMins = calcTotalStudyMinutes(prevSessions);
  const completedCount = calcCompletedSessions(sessions);
  const avgProductivity = calcAvgProductivity(sessions);
  const streak = calcStreak(allSessions || []);
  const subjectDist = calcSubjectDistribution(sessions);
  const dailyData = calcDailyStudyData(allSessions || [], daysBack > 30 ? 30 : daysBack);

  const completedTasks = (tasks || []).filter((t) => t.status === "done").length;
  const totalTasks = (tasks || []).length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Trend calculation
  const trend = prevTotalMins > 0
    ? Math.round(((totalMins - prevTotalMins) / prevTotalMins) * 100)
    : totalMins > 0 ? 100 : 0;

  // Productivity trend data
  const productivityTrend = dailyData.map((d) => {
    const daySessions = (allSessions || []).filter(
      (s) => format(parseISO(s.started_at), "yyyy-MM-dd") === d.date
    );
    const scored = daySessions.filter((s) => s.productivity_score != null);
    const avg = scored.length
      ? Math.round(scored.reduce((a, s) => a + (s.productivity_score || 0), 0) / scored.length)
      : 0;
    return { ...d, score: avg };
  });

  // Achievement unlocks
  const totalAllMins = calcTotalStudyMinutes(allSessions || []);
  const unlockedAchievements = ACHIEVEMENTS.filter((a) => {
    if (a.id === "first_session") return (allSessions || []).length >= a.requirement;
    if (a.id === "ten_sessions") return (allSessions || []).length >= a.requirement;
    if (a.id === "streak_7" || a.id === "streak_30") return streak >= a.requirement;
    if (a.id === "hour_100") return totalAllMins >= a.requirement;
    if (a.id === "tasks_50") return completedTasks >= a.requirement;
    return false;
  });

  // Streak calendar (last 28 days)
  const studyDatesSet = new Set(
    (allSessions || []).map((s) => format(parseISO(s.started_at), "yyyy-MM-dd"))
  );
  const calendarDays = Array.from({ length: 28 }, (_, i) => {
    const d = subDays(now, 27 - i);
    return { date: format(d, "yyyy-MM-dd"), dayNum: d.getDate(), active: studyDatesSet.has(format(d, "yyyy-MM-dd")) };
  });

  // Export CSV
  const handleExport = () => {
    const rows = [
      ["Date", "Subject", "Duration (min)", "Method", "Completed", "Productivity Score"],
      ...(allSessions || []).map((s) => [
        format(parseISO(s.started_at), "yyyy-MM-dd HH:mm"),
        s.subject,
        Math.round(s.duration_seconds / 60),
        s.method,
        s.is_completed ? "Yes" : "No",
        s.productivity_score ?? "",
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `studybuddy-analytics-${format(now, "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const hours = Math.round((totalMins / 60) * 10) / 10;
    const text = `📚 My StudyBuddy progress:\n⏱️ ${hours}h studied\n🔥 ${streak}-day streak\n✅ ${completedTasks} tasks done\n⚡ ${avgProductivity}% avg productivity`;
    const shareData = { title: "My StudyBuddy progress", text, url: window.location.origin };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      await navigator.clipboard.writeText(`${text}\n${shareData.url}`);
      toast({ title: "Copied to clipboard!" });
    }
  };

  const tooltipStyle = {
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: "8px",
    fontSize: "12px",
  };

  return (
    <AppLayout title="Analytics">
      <div className="px-4 py-5 space-y-4">
        {/* Period Selector */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Performance</h2>
          <div className="flex gap-1 bg-muted rounded-xl p-1">
            {PERIOD_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                size="sm"
                variant={period === opt.value ? "default" : "ghost"}
                className="h-7 px-3 text-xs rounded-lg"
                onClick={() => setPeriod(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] text-muted-foreground">Study Time</span>
              </div>
              <p className="text-2xl font-bold">{formatDuration(totalMins)}</p>
              {trend !== 0 && (
                <div className={`flex items-center gap-0.5 mt-1 text-[10px] ${trend > 0 ? "text-accent" : "text-destructive"}`}>
                  {trend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {Math.abs(trend)}% vs prev
                </div>
              )}
            </div>
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className="h-3.5 w-3.5 text-accent" />
                <span className="text-[10px] text-muted-foreground">Sessions</span>
              </div>
              <p className="text-2xl font-bold">{completedCount}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{sessions.length} total</p>
            </div>
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <Target className="h-3.5 w-3.5 text-[hsl(var(--warning))]" />
                <span className="text-[10px] text-muted-foreground">Productivity</span>
              </div>
              <p className="text-2xl font-bold">{avgProductivity}%</p>
              <p className="text-[10px] text-muted-foreground mt-1">Avg score</p>
            </div>
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle className="h-3.5 w-3.5 text-accent" />
                <span className="text-[10px] text-muted-foreground">Tasks Done</span>
              </div>
              <p className="text-2xl font-bold">{completedTasks}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{taskCompletionRate}% rate</p>
            </div>
          </div>
        )}

        {/* Daily Study Time Chart */}
        <div className="rounded-2xl bg-card border border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Daily Study Time</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} barCategoryGap="25%">
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`, "Study Time"]} />
                <Bar dataKey="mins" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Productivity Trend */}
        <div className="rounded-2xl bg-card border border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Productivity Trend</h3>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={productivityTrend}>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, "Score"]} />
                <Line type="monotone" dataKey="score" stroke="hsl(var(--accent))" strokeWidth={2.5} dot={{ r: 3, fill: "hsl(var(--accent))" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Distribution */}
        {subjectDist.length > 0 && (
          <div className="rounded-2xl bg-card border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Subject Distribution</h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectDist}
                      dataKey="minutes"
                      nameKey="subject"
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={55}
                      strokeWidth={2}
                      stroke="hsl(var(--card))"
                    >
                      {subjectDist.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`, ""]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5">
                {subjectDist.slice(0, 5).map((s, i) => (
                  <div key={s.subject} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="truncate flex-1">{s.subject}</span>
                    <span className="text-muted-foreground">{formatDuration(s.minutes)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Streak Calendar */}
        <div className="rounded-2xl bg-card border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[hsl(var(--warning))]" />
              <h3 className="text-sm font-semibold">Study Calendar</h3>
            </div>
            <div className="flex items-center gap-1 text-[hsl(var(--warning))]">
              <Flame className="h-4 w-4" />
              <span className="text-sm font-bold">{streak}</span>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((d) => (
              <div
                key={d.date}
                className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium ${
                  d.active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground"
                }`}
              >
                {d.dayNum}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">Last 28 days</p>
        </div>

        {/* Achievements */}
        <div className="rounded-2xl bg-card border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <Award className="h-4 w-4 text-[hsl(var(--warning))]" />
            <h3 className="text-sm font-semibold">Achievements</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {ACHIEVEMENTS.map((a) => {
              const unlocked = unlockedAchievements.includes(a);
              return (
                <div
                  key={a.id}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl text-center ${
                    unlocked ? "bg-primary/10" : "bg-muted/30 opacity-40"
                  }`}
                >
                  <a.icon className={`h-5 w-5 ${unlocked ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-[10px] font-medium leading-tight">{a.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Export & Share */}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="rounded-xl gap-2" onClick={handleExport}>
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button variant="outline" className="rounded-xl gap-2" onClick={handleShare}>
            <Share2 className="h-4 w-4" /> Share
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Stats;
