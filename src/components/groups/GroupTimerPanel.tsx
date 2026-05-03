import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import { useGroupTimer } from "@/hooks/useGroupTimer";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  groupId: string;
}

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
};

const GroupTimerPanel = ({ groupId }: Props) => {
  const { user } = useAuth();
  const { state, remainingSeconds, elapsedSeconds, start, pause, resume, reset } = useGroupTimer(groupId);
  const isHost = state.hostId === user?.id;
  const showRemaining = state.status !== "idle";

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-3 flex items-center gap-3">
        <Timer className="h-5 w-5 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground">Group focus session</p>
          <p className="text-lg font-bold tabular-nums leading-tight">
            {showRemaining ? fmt(remainingSeconds) : fmt(elapsedSeconds)}
          </p>
        </div>
        <div className="flex gap-1">
          {state.status === "idle" && (
            <Button size="sm" onClick={() => start(25)} className="gap-1">
              <Play className="h-3.5 w-3.5" /> Start
            </Button>
          )}
          {state.status === "running" && (
            <Button size="sm" variant="outline" onClick={pause} disabled={!isHost && !!state.hostId}>
              <Pause className="h-3.5 w-3.5" />
            </Button>
          )}
          {state.status === "paused" && (
            <Button size="sm" onClick={resume} disabled={!isHost && !!state.hostId}>
              <Play className="h-3.5 w-3.5" />
            </Button>
          )}
          {state.status !== "idle" && (
            <Button size="sm" variant="ghost" onClick={reset} disabled={!isHost && !!state.hostId}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default GroupTimerPanel;
