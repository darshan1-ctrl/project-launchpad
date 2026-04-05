import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Play, ExternalLink, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
}

const Videos = () => {
  const [query, setQuery] = useState("");
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const { toast } = useToast();

  const searchVideos = async (pageToken?: string) => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-search", {
        body: { query: query.trim(), maxResults: 10, pageToken },
      });
      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setVideos(pageToken ? [...videos, ...data.videos] : data.videos);
      setNextPageToken(data.nextPageToken ?? null);
    } catch (err: any) {
      toast({ title: "Search failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const suggestedTopics = ["Study techniques", "Time management", "Math explained", "Science revision", "Focus music"];

  return (
    <AppLayout title="Videos">
      <div className="px-4 py-5 space-y-4">
        <form
          onSubmit={(e) => { e.preventDefault(); searchVideos(); }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search educational videos..."
              className="pl-9"
            />
          </div>
          <Button type="submit" disabled={loading || !query.trim()}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </form>

        {videos.length === 0 && !loading && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Suggested topics:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedTopics.map((topic) => (
                <Button
                  key={topic}
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => { setQuery(topic); }}
                >
                  {topic}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {videos.map((video) => (
            <Card key={video.id} className="overflow-hidden border shadow-sm">
              <CardContent className="p-0">
                <div className="flex gap-3 p-3">
                  <div className="relative w-32 h-20 rounded-lg overflow-hidden shrink-0 bg-muted">
                    {video.thumbnail && (
                      <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <Play className="h-6 w-6 text-white fill-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium line-clamp-2" dangerouslySetInnerHTML={{ __html: video.title }} />
                    <p className="text-xs text-muted-foreground mt-1">{video.channelTitle}</p>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary mt-1.5 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" /> Watch
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {nextPageToken && videos.length > 0 && (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => searchVideos(nextPageToken)}
            disabled={loading}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Load More
          </Button>
        )}
      </div>
    </AppLayout>
  );
};

export default Videos;
