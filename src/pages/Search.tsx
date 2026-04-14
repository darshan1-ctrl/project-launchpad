import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Search as SearchIcon, BookOpen, CheckSquare, Target, FileText, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SearchResult {
  type: "session" | "task" | "goal" | "document";
  id: string;
  title: string;
  subtitle?: string;
}

const SearchPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = async (q: string) => {
    if (!q.trim() || !user) return;
    setLoading(true);
    setSearched(true);
    const term = `%${q.trim()}%`;

    const [sessions, tasks, goals, docs] = await Promise.all([
      supabase.from("study_sessions").select("id, subject, method").eq("user_id", user.id).ilike("subject", term).limit(10),
      supabase.from("tasks").select("id, title, status").eq("user_id", user.id).ilike("title", term).limit(10),
      supabase.from("goals").select("id, title, status").eq("user_id", user.id).ilike("title", term).limit(10),
      supabase.from("documents").select("id, name, mime_type").eq("user_id", user.id).ilike("name", term).limit(10),
    ]);

    const r: SearchResult[] = [
      ...(sessions.data || []).map(s => ({ type: "session" as const, id: s.id, title: s.subject, subtitle: s.method })),
      ...(tasks.data || []).map(t => ({ type: "task" as const, id: t.id, title: t.title, subtitle: t.status })),
      ...(goals.data || []).map(g => ({ type: "goal" as const, id: g.id, title: g.title, subtitle: g.status })),
      ...(docs.data || []).map(d => ({ type: "document" as const, id: d.id, title: d.name, subtitle: d.mime_type })),
    ];
    setResults(r);
    setLoading(false);
  };

  const icons = { session: BookOpen, task: CheckSquare, goal: Target, document: FileText };
  const routes = { session: "/study", task: "/tasks", goal: "/goals", document: "/documents" };

  return (
    <AppLayout title="Search">
      <div className="p-4 space-y-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search sessions, tasks, goals, documents..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && doSearch(query)}
            className="pl-9"
            autoFocus
          />
        </div>

        {loading && (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        )}

        {!loading && searched && results.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No results found for "{query}"</p>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-2">
            {results.map(r => {
              const Icon = icons[r.type];
              return (
                <button
                  key={`${r.type}-${r.id}`}
                  onClick={() => navigate(routes[r.type])}
                  className="w-full text-left"
                >
                  <Card className="hover:bg-accent/50 transition-colors">
                    <CardContent className="flex items-center gap-3 p-3">
                      <Icon className="h-5 w-5 text-primary shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{r.title}</p>
                        {r.subtitle && <p className="text-xs text-muted-foreground capitalize">{r.subtitle}</p>}
                      </div>
                      <span className="text-[10px] uppercase text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{r.type}</span>
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default SearchPage;
