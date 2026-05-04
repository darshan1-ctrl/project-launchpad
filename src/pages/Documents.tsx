import { useState, useCallback, lazy, Suspense } from "react";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useFolders, useDocuments, useCreateFolder, useUploadDocument, useDeleteDocument, useDeleteFolder } from "@/hooks/useDocuments";
import { FileText, FolderPlus, Upload, Trash2, Folder, ArrowLeft, Search, File, Image, FileSpreadsheet, FileUp, Sparkles } from "lucide-react";
import { format } from "date-fns";
import type { Document } from "@/hooks/useDocuments";

// Lazy-load viewer (pulls in react-pdf + tesseract on demand only)
const DocumentViewer = lazy(() => import("@/components/documents/DocumentViewer"));

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) return <Image className="h-5 w-5 text-accent" />;
  if (mimeType.includes("spreadsheet") || mimeType.includes("csv")) return <FileSpreadsheet className="h-5 w-5 text-accent" />;
  if (mimeType.includes("pdf")) return <FileText className="h-5 w-5 text-destructive" />;
  return <File className="h-5 w-5 text-muted-foreground" />;
}

const Documents = () => {
  const { toast } = useToast();
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [folderName, setFolderName] = useState("");
  const [folderOpen, setFolderOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [viewerDoc, setViewerDoc] = useState<Document | null>(null);

  const { data: folders = [] } = useFolders();
  const { data: documents = [], isLoading } = useDocuments(currentFolder);
  const createFolder = useCreateFolder();
  const uploadDoc = useUploadDocument();
  const deleteDoc = useDeleteDocument();
  const deleteFolder = useDeleteFolder();

  const currentFolderName = currentFolder ? folders.find(f => f.id === currentFolder)?.name : null;
  const childFolders = folders.filter(f => f.parent_id === currentFolder);

  const filtered = search
    ? documents.filter(d => d.name.toLowerCase().includes(search.toLowerCase()))
    : documents;

  const handleFiles = useCallback((files: FileList | File[]) => {
    Array.from(files).forEach(file => {
      if (file.size > 20 * 1024 * 1024) {
        toast({ title: `${file.name} is too large (max 20MB)`, variant: "destructive" });
        return;
      }
      uploadDoc.mutate({ file, folder_id: currentFolder }, {
        onSuccess: () => toast({ title: `Uploaded ${file.name}` }),
        onError: () => toast({ title: `Failed to upload ${file.name}`, variant: "destructive" }),
      });
    });
  }, [currentFolder, uploadDoc, toast]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  return (
    <AppLayout title="Documents">
      <div
        className="p-4 space-y-4"
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {/* Header Actions */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search files..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Dialog open={folderOpen} onOpenChange={setFolderOpen}>
            <DialogTrigger asChild>
              <Button size="icon" variant="outline"><FolderPlus className="h-4 w-4" /></Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Folder</DialogTitle></DialogHeader>
              <Input placeholder="Folder name" value={folderName} onChange={e => setFolderName(e.target.value)} />
              <Button onClick={() => {
                if (!folderName.trim()) return;
                createFolder.mutate({ name: folderName.trim(), parent_id: currentFolder }, {
                  onSuccess: () => { setFolderName(""); setFolderOpen(false); toast({ title: "Folder created" }); },
                });
              }}>Create</Button>
            </DialogContent>
          </Dialog>
          <Button size="icon" variant="outline" onClick={() => document.getElementById("pdf-input")?.click()} title="Upload PDF">
            <FileUp className="h-4 w-4 text-destructive" />
          </Button>
          <Button size="icon" variant="outline" onClick={() => document.getElementById("file-input")?.click()} title="Upload any file">
            <Upload className="h-4 w-4" />
          </Button>
          <input id="file-input" type="file" multiple className="hidden" onChange={e => e.target.files && handleFiles(e.target.files)} />
          <input id="pdf-input" type="file" accept="application/pdf" multiple className="hidden" onChange={e => e.target.files && handleFiles(e.target.files)} />
        </div>

        {/* Breadcrumb */}
        {currentFolder && (
          <button onClick={() => setCurrentFolder(null)} className="flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to root
          </button>
        )}
        {currentFolderName && <p className="text-sm font-semibold text-foreground">{currentFolderName}</p>}

        {/* Drop zone overlay */}
        {dragging && (
          <Card className="border-2 border-dashed border-primary bg-primary/5">
            <CardContent className="flex flex-col items-center justify-center py-12 text-primary">
              <Upload className="h-10 w-10 mb-2" />
              <p className="font-medium">Drop files here to upload</p>
            </CardContent>
          </Card>
        )}

        {/* Folders */}
        {childFolders.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {childFolders.map(f => (
              <button
                key={f.id}
                onClick={() => setCurrentFolder(f.id)}
                className="flex items-center gap-2 p-3 rounded-lg border bg-card hover:bg-accent transition-colors text-left"
              >
                <Folder className="h-5 w-5 text-primary shrink-0" />
                <span className="text-sm font-medium truncate flex-1">{f.name}</span>
                <button
                  onClick={e => { e.stopPropagation(); deleteFolder.mutate(f.id); }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </button>
            ))}
          </div>
        )}

        {/* Files */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mb-3 opacity-30" />
              <p className="text-sm font-medium">No documents yet</p>
              <p className="text-xs mt-1">Upload files or drag & drop them here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map(doc => (
              <Card key={doc.id} className="hover:bg-accent/50 transition-colors cursor-pointer" onClick={() => setViewerDoc(doc)}>
                <CardContent className="flex items-center gap-3 p-3">
                  {getFileIcon(doc.mime_type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate flex items-center gap-1">
                      {doc.name}
                      {(doc as any).summary && <Sparkles className="h-3 w-3 text-primary shrink-0" />}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(doc.file_size)} · {format(new Date(doc.created_at), "MMM d, yyyy")}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={(e) => { e.stopPropagation(); deleteDoc.mutate({ id: doc.id, file_path: doc.file_path }); }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <Suspense fallback={null}>
        {viewerDoc && <DocumentViewer doc={viewerDoc} open={!!viewerDoc} onOpenChange={(v) => !v && setViewerDoc(null)} />}
      </Suspense>
    </AppLayout>
  );
};

export default Documents;
