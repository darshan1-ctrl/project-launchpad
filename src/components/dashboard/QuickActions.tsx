import { Play, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";

const QuickActions = () => {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Button className="h-auto py-4 flex-col gap-2 rounded-2xl bg-primary hover:bg-primary/90">
        <Play className="h-6 w-6" />
        <span className="text-sm font-semibold">Start Study</span>
      </Button>
      <Button
        variant="outline"
        className="h-auto py-4 flex-col gap-2 rounded-2xl border-2 border-dashed"
      >
        <PenLine className="h-6 w-6" />
        <span className="text-sm font-semibold">Add Task</span>
      </Button>
    </div>
  );
};

export default QuickActions;
