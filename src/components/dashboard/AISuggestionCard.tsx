import { Sparkles, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const AISuggestionCard = () => {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10 p-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold mb-1">AI Study Tip</h3>
          <p className="text-xs text-muted-foreground leading-relaxed mb-3">
            Based on your progress, try reviewing <strong>quadratic equations</strong> with spaced repetition today. You're 85% through this topic!
          </p>
          <Button size="sm" variant="secondary" className="h-7 text-xs rounded-full">
            Start Review <ChevronRight className="h-3 w-3 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AISuggestionCard;
