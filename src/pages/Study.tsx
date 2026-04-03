import AppLayout from "@/components/AppLayout";
import { BookOpen, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const subjects = [
  { name: "Mathematics", progress: 72, color: "bg-primary" },
  { name: "Physics", progress: 58, color: "bg-accent" },
  { name: "Chemistry", progress: 45, color: "bg-[hsl(var(--warning))]" },
  { name: "Biology", progress: 33, color: "bg-destructive" },
];

const Study = () => {
  return (
    <AppLayout title="Study">
      <div className="px-4 py-5 space-y-4">
        <div>
          <h2 className="text-xl font-bold">Your Subjects</h2>
          <p className="text-sm text-muted-foreground">Pick a subject to study</p>
        </div>

        {subjects.map((s) => (
          <div key={s.name} className="rounded-2xl bg-card border border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.progress}% complete</p>
                </div>
              </div>
              <Button size="sm" variant="secondary" className="rounded-full gap-1">
                <Play className="h-3 w-3" /> Study
              </Button>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.progress}%` }} />
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default Study;
