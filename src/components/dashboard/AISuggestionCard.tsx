import { useState, useEffect } from "react";
import { Sparkles, ChevronRight, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const AISuggestionCard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tip, setTip] = useState<{ tip: string; emoji: string; category: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const fetchTip = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("study-ai", {
        body: { type: "daily_tip" },
      });
      if (error) throw error;
      if (data?.tip) {
        setTip(data);
      }
    } catch (e) {
      console.error("AI tip error:", e);
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    if (user && !hasLoaded) fetchTip();
  }, [user]);

  return (
    <div className="rounded-2xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10 p-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold">AI Study Tip</h3>
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={fetchTip} disabled={loading}>
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          {loading && !tip ? (
            <div className="flex items-center gap-2 py-2">
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Getting personalized tip...</span>
            </div>
          ) : tip ? (
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              {tip.emoji} {tip.tip}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              Start studying to get personalized AI tips!
            </p>
          )}
          <Button
            size="sm"
            variant="secondary"
            className="h-7 text-xs rounded-full"
            onClick={() => navigate("/chat")}
          >
            Ask AI <ChevronRight className="h-3 w-3 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AISuggestionCard;
