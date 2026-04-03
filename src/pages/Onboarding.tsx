import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Target, Calendar, Bell, ChevronRight, Sparkles, Brain, TrendingUp } from "lucide-react";

const STUDY_GOALS = [
  { id: "ace-exams", label: "Ace my exams", icon: Target },
  { id: "learn-new", label: "Learn something new", icon: Sparkles },
  { id: "build-habits", label: "Build study habits", icon: Brain },
  { id: "improve-grades", label: "Improve my grades", icon: TrendingUp },
];

const SCHEDULE_OPTIONS = [
  { id: "15min", label: "15 min/day", desc: "Light & steady" },
  { id: "30min", label: "30 min/day", desc: "Balanced" },
  { id: "60min", label: "1 hour/day", desc: "Focused" },
  { id: "custom", label: "Custom", desc: "Set your own" },
];

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>([]);
  const [schedule, setSchedule] = useState("");
  const navigate = useNavigate();

  const toggleGoal = (id: string) => {
    setGoals((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
  };

  const finish = () => {
    localStorage.setItem("onboarding_complete", "true");
    navigate("/");
  };

  const steps = [
    // Welcome
    <div key="welcome" className="text-center space-y-6 py-4">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary/10">
        <BookOpen className="w-10 h-10 text-primary" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold">Welcome to StudyBuddy</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Your AI-powered study companion. Let's personalize your experience in a few quick steps.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3 pt-2">
        {[
          { icon: Target, label: "Set Goals" },
          { icon: Calendar, label: "Plan Schedule" },
          { icon: Brain, label: "Start Learning" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-muted/50">
            <Icon className="w-5 h-5 text-primary" />
            <span className="text-xs font-medium">{label}</span>
          </div>
        ))}
      </div>
      <Button className="w-full" onClick={() => setStep(1)}>
        Get started <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>,

    // Goals
    <div key="goals" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="text-lg font-bold">What are your goals?</h2>
        <p className="text-sm text-muted-foreground">Select all that apply</p>
      </div>
      <div className="grid gap-2">
        {STUDY_GOALS.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            variant={goals.includes(id) ? "default" : "outline"}
            className="h-auto py-3 justify-start gap-3 text-sm"
            onClick={() => toggleGoal(id)}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Button>
        ))}
      </div>
      <Button className="w-full" onClick={() => setStep(2)} disabled={goals.length === 0}>
        Continue <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>,

    // Schedule
    <div key="schedule" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="text-lg font-bold">Daily study time</h2>
        <p className="text-sm text-muted-foreground">How much time can you commit?</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {SCHEDULE_OPTIONS.map(({ id, label, desc }) => (
          <Button
            key={id}
            variant={schedule === id ? "default" : "outline"}
            className="h-auto py-4 flex-col gap-1"
            onClick={() => setSchedule(id)}
          >
            <span className="font-semibold text-sm">{label}</span>
            <span className="text-xs opacity-70">{desc}</span>
          </Button>
        ))}
      </div>
      <Button className="w-full" onClick={() => setStep(3)} disabled={!schedule}>
        Continue <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>,

    // Notifications
    <div key="notifications" className="text-center space-y-6 py-4">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10">
        <Bell className="w-8 h-8 text-accent" />
      </div>
      <div className="space-y-2">
        <h2 className="text-lg font-bold">Stay on track</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Enable notifications to get study reminders and track your progress.
        </p>
      </div>
      <div className="space-y-2">
        <Button
          className="w-full"
          onClick={() => {
            if ("Notification" in window) Notification.requestPermission();
            finish();
          }}
        >
          Enable notifications
        </Button>
        <Button variant="ghost" className="w-full text-muted-foreground" onClick={finish}>
          Maybe later
        </Button>
      </div>
    </div>,
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        {step > 0 && <Progress value={(step / (steps.length - 1)) * 100} className="h-2" />}
        <Card className="border-0 shadow-lg">
          <CardContent className="pt-6 pb-6">{steps[step]}</CardContent>
        </Card>
        {step > 0 && (
          <button className="block mx-auto text-sm text-muted-foreground hover:text-foreground" onClick={() => setStep(step - 1)}>
            Go back
          </button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
