import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, MessageCircle, BookOpen } from "lucide-react";

const FAQS = [
  {
    q: "How do I start a study session?",
    a: "Tap the Study tab in the bottom nav, choose a method (Pomodoro, Time-Blocking, or Free-flow), pick a subject, and hit Start.",
  },
  {
    q: "How are streaks calculated?",
    a: "Your streak increases by 1 for each consecutive day with at least one completed study session or habit completion.",
  },
  {
    q: "Can I use StudyBuddy offline?",
    a: "Yes — StudyBuddy is a PWA. Install it from your browser and most features work offline. Changes sync when you come back online.",
  },
  {
    q: "How do I reset my password?",
    a: "Sign out, tap 'Forgot password?' on the login screen, and follow the email link.",
  },
];

const Help = () => {
  return (
    <AppLayout title="Help & Support">
      <div className="px-4 py-5 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary" /> Contact us
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Need a hand? Email our support team and we'll get back to you within 24 hours.
            </p>
            <Button asChild className="w-full">
              <a href="mailto:support@studybuddy.app?subject=StudyBuddy%20Support">
                <Mail className="h-4 w-4 mr-2" /> Email support
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" /> Frequently asked
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {FAQS.map((f) => (
              <div key={f.q}>
                <p className="text-sm font-semibold">{f.q}</p>
                <p className="text-sm text-muted-foreground mt-1">{f.a}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Help;
