import { useState } from "react";
import { Calendar, Clock, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Slot {
  start_time: string;
  duration_minutes: number;
  suggested_subject: string;
  suggested_method: string;
  reason: string;
}

const SmartScheduleWidget = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [insight, setInsight] = useState<string>("");

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("study-ai", {
        body: { type: "smart_schedule" },
      });
      if (error) throw error;
      setSlots(data.slots || []);
      setInsight(data.insight || "");
    } catch (e: any) {
      toast({ title: "Couldn't generate schedule", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-2xl bg-gradient-to-br from-accent/5 to-primary/5 border-accent/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-accent" />
            </div>
            <h3 className="text-sm font-semibold">Smart Schedule</h3>
          </div>
          <Button size="sm" variant="ghost" onClick={fetchSchedule} disabled={loading} className="h-7 text-xs">
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
            {slots ? "Refresh" : "Generate"}
          </Button>
        </div>

        {!slots && !loading && (
          <p className="text-xs text-muted-foreground">AI suggests optimal study times based on your patterns.</p>
        )}

        {slots && slots.length > 0 && (
          <div className="space-y-2">
            {slots.map((slot, i) => (
              <button
                key={i}
                onClick={() => navigate("/study")}
                className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg bg-card hover:bg-accent/10 border border-border/50 transition-colors"
              >
                <div className="text-center shrink-0">
                  <Clock className="h-3 w-3 mx-auto text-accent mb-0.5" />
                  <p className="text-xs font-bold">{slot.start_time}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">
                    {slot.suggested_subject} · {slot.duration_minutes}m
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">{slot.reason}</p>
                </div>
              </button>
            ))}
            {insight && (
              <p className="text-[11px] text-muted-foreground italic mt-2 px-1">💡 {insight}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SmartScheduleWidget;
