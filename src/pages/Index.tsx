import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import StudySummaryCard from "@/components/dashboard/StudySummaryCard";
import StreakWidget from "@/components/dashboard/StreakWidget";
import DailyGoalProgress from "@/components/dashboard/DailyGoalProgress";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentActivity from "@/components/dashboard/RecentActivity";
import AISuggestionCard from "@/components/dashboard/AISuggestionCard";
import UpcomingTasks from "@/components/dashboard/UpcomingTasks";
import MiniStudyChart from "@/components/dashboard/MiniStudyChart";
import SmartScheduleWidget from "@/components/dashboard/SmartScheduleWidget";
import NotificationPermissionPrompt from "@/components/NotificationPermissionPrompt";
import { useSmartReminders } from "@/hooks/useSmartReminders";

const Index = () => {
  const { user } = useAuth();
  useSmartReminders();
  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Student";

  return (
    <AppLayout title="StudyBuddy">
      <div className="px-4 py-5 space-y-4">
        <div>
          <h2 className="text-xl font-bold">Hey, {firstName} 👋</h2>
          <p className="text-sm text-muted-foreground">Let's make today count</p>
        </div>

        <NotificationPermissionPrompt />
        <StudySummaryCard />
        <QuickActions />
        <DailyGoalProgress />
        <AISuggestionCard />
        <SmartScheduleWidget />
        <StreakWidget />
        <MiniStudyChart />
        <UpcomingTasks />
        <RecentActivity />
      </div>
    </AppLayout>
  );
};

export default Index;
