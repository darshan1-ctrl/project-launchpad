import { useEffect, useState } from "react";
import { Document as PdfDocument, Page as PdfPage } from "react-pdf";
import "@/lib/pdfWorker";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, Sparkles, Download, Share2, ChevronLeft, ChevronRight, ScanText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { extractPdfText } from "@/lib/pdfWorker";
import { ocrImage } from "@/lib/ocr";
import { useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import type { Document } from "@/hooks/useDocuments";

interface Props {
  doc: Document | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const DocumentViewer = ({ doc, open, onOpenChange }: Props) => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [url, setUrl] = useState<string | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [summary, setSummary] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | "summary" | "ocr">(null);
  const [ocrProgress, setOcrProgress] = useState(0);

  const isPdf = doc?.mime_type.includes("pdf");
  const isImage = doc?.mime_type.startsWith("image/");

  useEffect(() => {
    if (!doc) return;
    setSummary((doc as any).summary || null);
    setExtractedText((doc as any).extracted_text || null);
    setPageNum(1);
    (async () => {
      const { data } = await supabase.storage.from("study-attachments").createSignedUrl(doc.file_path, 3600);
      setUrl(data?.signedUrl || null);
    })();
  }, [doc]);

  const handleSummarize = async () => {
    if (!doc || !url) return;
    setBusy("summary");
    try {
      let text = extractedText;
      if (!text) {
        if (isPdf) {
          const res = await fetch(url);
          text = await extractPdfText(await res.blob());
        } else if (isImage) {
          const res = await fetch(url);
          text = await ocrImage(await res.blob(), setOcrProgress);
        } else {
          const res = await fetch(url);
          text = await res.text();
        }
        setExtractedText(text);
      }
      const { data, error } = await supabase.functions.invoke("summarize-document", {
        body: { documentId: doc.id, text },
      });
      if (error) throw error;
      setSummary(data.summary);
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Summary ready" });
    } catch (e: any) {
      toast({ title: "Summary failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(null);
      setOcrProgress(0);
    }
  };

  const handleOcr = async () => {
    if (!doc || !url || !isImage) return;
    setBusy("ocr");
    try {
      const res = await fetch(url);
      const text = await ocrImage(await res.blob(), setOcrProgress);
      setExtractedText(text);
      await supabase.from("documents").update({ extracted_text: text.slice(0, 100000) }).eq("id", doc.id);
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Text extracted", description: `${text.length} characters` });
    } catch (e: any) {
      toast({ title: "OCR failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(null);
      setOcrProgress(0);
    }
  };

  const handleShare = async () => {
    if (!doc || !url) return;
    const shareData = {
      title: doc.name,
      text: summary ? `${doc.name}\n\n${summary.slice(0, 200)}...` : `Check out ${doc.name}`,
      url,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      await navigator.clipboard.writeText(`${shareData.text}\n${url}`);
      toast({ title: "Copied to clipboard" });
    }
  };

  const handleDownload = () => {
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = doc?.name || "document";
    a.click();
  };

  if (!doc) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{doc.name}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={handleSummarize} disabled={busy !== null}>
            {busy === "summary" ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
            {summary ? "Regenerate summary" : "AI Summary"}
          </Button>
          {isImage && (
            <Button size="sm" variant="outline" onClick={handleOcr} disabled={busy !== null}>
              {busy === "ocr" ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <ScanText className="h-3 w-3 mr-1" />}
              Extract text {ocrProgress > 0 && busy === "ocr" && `(${ocrProgress}%)`}
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={handleDownload}><Download className="h-3 w-3 mr-1" />Download</Button>
          <Button size="sm" variant="outline" onClick={handleShare}><Share2 className="h-3 w-3 mr-1" />Share</Button>
        </div>

        {ocrProgress > 0 && busy && (
          <div className="text-xs text-muted-foreground">Processing: {ocrProgress}%</div>
        )}

        <Tabs defaultValue="preview">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            {summary && <TabsTrigger value="summary">Summary</TabsTrigger>}
            {extractedText && <TabsTrigger value="text">Text</TabsTrigger>}
          </TabsList>

          <TabsContent value="preview">
            {isPdf && url && (
              <div className="flex flex-col items-center">
                <PdfDocument file={url} onLoadSuccess={({ numPages }) => setNumPages(numPages)} loading={<Loader2 className="h-6 w-6 animate-spin" />}>
                  <PdfPage pageNumber={pageNum} width={Math.min(window.innerWidth - 80, 700)} />
                </PdfDocument>
                {numPages > 1 && (
                  <div className="flex items-center gap-2 mt-2">
                    <Button size="icon" variant="outline" onClick={() => setPageNum(p => Math.max(1, p - 1))} disabled={pageNum <= 1}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm">{pageNum} / {numPages}</span>
                    <Button size="icon" variant="outline" onClick={() => setPageNum(p => Math.min(numPages, p + 1))} disabled={pageNum >= numPages}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
            {isImage && url && <img src={url} alt={doc.name} className="rounded-lg max-h-[60vh] mx-auto" />}
            {!isPdf && !isImage && (
              <div className="text-center py-8 text-sm text-muted-foreground">
                Preview not available. <Button variant="link" onClick={handleDownload}>Download to view</Button>
              </div>
            )}
          </TabsContent>

          {summary && (
            <TabsContent value="summary">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{summary}</ReactMarkdown>
              </div>
            </TabsContent>
          )}

          {extractedText && (
            <TabsContent value="text">
              <pre className="text-xs whitespace-pre-wrap bg-muted p-3 rounded-lg max-h-[60vh] overflow-y-auto">{extractedText}</pre>
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentViewer;
