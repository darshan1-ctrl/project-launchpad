import { useState, useRef, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  useMyGroups, useGroupMessages, useGroupMembers,
  useCreateGroup, useJoinGroup, useSendGroupMessage, useLeaveGroup,
} from "@/hooks/useGroups";
import { useGroupPresence } from "@/hooks/useGroupPresence";
import GroupTimerPanel from "@/components/groups/GroupTimerPanel";
import { Circle } from "lucide-react";
import { Users, Plus, LogIn, Send, ArrowLeft, Copy, UserMinus, KeyRound, QrCode, ScanLine } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import QRScanner from "@/components/groups/QRScanner";
import { format } from "date-fns";

const Groups = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [manualPayload, setManualPayload] = useState("");
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const submitInvitePayload = (text: string) => {
    const code = text.startsWith("studybuddy:invite:")
      ? text.replace("studybuddy:invite:", "").trim()
      : text.trim();
    if (!code) {
      toast({ title: "Enter an invite code or payload", variant: "destructive" });
      return;
    }
    setScanOpen(false);
    setManualPayload("");
    joinGroup.mutate(code, {
      onSuccess: () => toast({ title: "Joined group!" }),
      onError: (e) => toast({ title: e.message || "Failed to join", variant: "destructive" }),
    });
  };
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: groups = [] } = useMyGroups();
  const { data: messages = [] } = useGroupMessages(selectedGroup);
  const { data: members = [] } = useGroupMembers(selectedGroup);
  const createGroup = useCreateGroup();
  const joinGroup = useJoinGroup();
  const sendMessage = useSendGroupMessage();
  const leaveGroup = useLeaveGroup();

  const selectedGroupData = groups.find(g => g.id === selectedGroup);
  const { online, typingUsers, setTyping } = useGroupPresence(selectedGroup, user?.user_metadata?.full_name);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Group list view
  if (!selectedGroup) {
    return (
      <AppLayout title="Study Groups">
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 transition-colors">
                  <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold">Create Group</p>
                    <p className="text-xs text-muted-foreground">Start a new study group</p>
                  </div>
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Study Group</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <Input placeholder="Group name" value={groupName} onChange={e => setGroupName(e.target.value)} />
                  <Input placeholder="Description (optional)" value={groupDesc} onChange={e => setGroupDesc(e.target.value)} />
                  <Button className="w-full" onClick={() => {
                    if (!groupName.trim()) return;
                    createGroup.mutate({ name: groupName.trim(), description: groupDesc || undefined }, {
                      onSuccess: () => { setGroupName(""); setGroupDesc(""); setCreateOpen(false); toast({ title: "Group created!" }); },
                      onError: (e) => toast({ title: e.message || "Failed to create group", variant: "destructive" }),
                    });
                  }} disabled={createGroup.isPending}>Create</Button>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
              <DialogTrigger asChild>
                <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-accent/40 bg-accent/5 hover:bg-accent/10 transition-colors">
                  <div className="w-12 h-12 rounded-full bg-accent/15 flex items-center justify-center">
                    <KeyRound className="h-6 w-6 text-accent" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold">Join with Code</p>
                    <p className="text-xs text-muted-foreground">Enter an invite code</p>
                  </div>
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Join with Invite Code</DialogTitle></DialogHeader>
                <Input placeholder="Enter invite code" value={inviteCode} onChange={e => setInviteCode(e.target.value)} />
                <Button className="w-full" onClick={() => {
                  if (!inviteCode.trim()) return;
                  joinGroup.mutate(inviteCode.trim(), {
                    onSuccess: () => { setInviteCode(""); setJoinOpen(false); toast({ title: "Joined group!" }); },
                    onError: (e) => toast({ title: e.message || "Failed to join", variant: "destructive" }),
                  });
                }} disabled={joinGroup.isPending}>Join</Button>
                <Button variant="outline" className="w-full gap-2" onClick={() => { setJoinOpen(false); setScanOpen(true); }}>
                  <ScanLine className="h-4 w-4" /> Scan QR Code
                </Button>
              </DialogContent>
            </Dialog>
            <Dialog open={scanOpen} onOpenChange={(o) => { setScanOpen(o); if (!o) setManualPayload(""); }}>
              <DialogContent>
                <DialogHeader><DialogTitle>Scan Group QR Code</DialogTitle></DialogHeader>
                {scanOpen && (
                  <QRScanner
                    onScan={(text) => submitInvitePayload(text)}
                    onError={(msg) => toast({ title: "Camera error", description: msg, variant: "destructive" })}
                  />
                )}
                <p className="text-xs text-muted-foreground text-center">Point your camera at a group's QR code</p>
                <div className="flex items-center gap-2 py-1">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted-foreground">or paste manually</span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <Input
                  placeholder="Paste invite code or studybuddy:invite:… payload"
                  value={manualPayload}
                  onChange={(e) => setManualPayload(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") submitInvitePayload(manualPayload); }}
                />
                <Button
                  className="w-full"
                  disabled={!manualPayload.trim() || joinGroup.isPending}
                  onClick={() => submitInvitePayload(manualPayload)}
                >
                  Join with pasted code
                </Button>
              </DialogContent>
            </Dialog>
          </div>

          {groups.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mb-3 opacity-30" />
                <p className="text-sm font-medium">No groups yet</p>
                <p className="text-xs mt-1">Create or join a study group to collaborate</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {groups.map(g => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGroup(g.id)}
                  className="w-full text-left p-4 rounded-lg border bg-card hover:bg-accent transition-colors"
                >
                  <p className="font-medium text-sm">{g.name}</p>
                  {g.description && <p className="text-xs text-muted-foreground mt-0.5">{g.description}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Created {format(new Date(g.created_at), "MMM d, yyyy")}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  // Group detail / chat view
  return (
    <AppLayout title={selectedGroupData?.name || "Group"}>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-2 border-b">
          <Button size="icon" variant="ghost" onClick={() => setSelectedGroup(null)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <p className="text-sm font-semibold">{selectedGroupData?.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Circle className="h-2 w-2 fill-accent text-accent" />
              {online.length} online · {members.length} member{members.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setQrOpen(true)}
            title="Show QR code"
          >
            <QrCode className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => {
              navigator.clipboard.writeText(selectedGroupData?.invite_code || "");
              toast({ title: "Invite code copied!" });
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-destructive"
            onClick={() => {
              leaveGroup.mutate(selectedGroup, {
                onSuccess: () => { setSelectedGroup(null); toast({ title: "Left group" }); },
              });
            }}
          >
            <UserMinus className="h-4 w-4" />
          </Button>
        </div>

        <Dialog open={qrOpen} onOpenChange={setQrOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader><DialogTitle>Group Invite QR</DialogTitle></DialogHeader>
            <div className="flex flex-col items-center gap-3 py-2">
              {selectedGroupData?.invite_code && (
                <div className="bg-white p-4 rounded-lg">
                  <QRCodeSVG
                    value={`studybuddy:invite:${selectedGroupData.invite_code}`}
                    size={220}
                    level="M"
                  />
                </div>
              )}
              <p className="text-xs text-muted-foreground">Code</p>
              <p className="font-mono text-sm font-semibold tracking-wider">{selectedGroupData?.invite_code}</p>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => {
                navigator.clipboard.writeText(selectedGroupData?.invite_code || "");
                toast({ title: "Invite code copied!" });
              }}>
                <Copy className="h-3.5 w-3.5" /> Copy code
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Group timer */}
        <div className="px-4 pt-3">
          <GroupTimerPanel groupId={selectedGroup} />
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.length === 0 && (
            <p className="text-center text-xs text-muted-foreground py-8">No messages yet. Say hello!</p>
          )}
          {messages.map(msg => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${isMe ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {!isMe && <p className="text-xs font-medium text-muted-foreground mb-0.5">{msg.sender_id.slice(0, 8)}</p>}
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                    {format(new Date(msg.created_at), "HH:mm")}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <p className="px-4 pb-1 text-xs text-muted-foreground italic">
            {typingUsers.length === 1 ? "Someone is typing…" : `${typingUsers.length} people are typing…`}
          </p>
        )}

        {/* Input */}
        <div className="flex gap-2 px-4 py-3 border-t">
          <Input
            placeholder="Type a message..."
            value={message}
            onChange={e => {
              setMessage(e.target.value);
              setTyping(e.target.value.length > 0);
            }}
            onBlur={() => setTyping(false)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey && message.trim()) {
                e.preventDefault();
                sendMessage.mutate({ group_id: selectedGroup, content: message.trim() });
                setMessage("");
                setTyping(false);
              }
            }}
          />
          <Button
            size="icon"
            disabled={!message.trim() || sendMessage.isPending}
            onClick={() => {
              if (!message.trim()) return;
              sendMessage.mutate({ group_id: selectedGroup, content: message.trim() });
              setMessage("");
            }}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Groups;
