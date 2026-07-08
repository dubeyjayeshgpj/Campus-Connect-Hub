import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { BellRing, Plus, Trash2, ShieldAlert, AlertCircle, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { Card, CardContent } from "@/components/ui/card";

const noticeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  content: z.string().min(10, "Content must be at least 10 characters"),
  priority: z.enum(["normal", "important", "urgent"]),
});

type NoticeFormValues = z.infer<typeof noticeSchema>;

export default function Notices() {
  const { user, userProfile, isAdmin } = useAuth();
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "notices"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching notices:", error);
      toast.error("Failed to load notices");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const form = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      title: "",
      content: "",
      priority: "normal",
    },
  });

  const onSubmit = async (data: NoticeFormValues) => {
    if (!user || !userProfile || !isAdmin) return;
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "notices"), {
        ...data,
        authorName: userProfile.displayName,
        authorId: user.uid,
        createdAt: serverTimestamp(),
      });
      toast.success("Notice posted successfully");
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error(error);
      toast.error("Failed to post notice");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, "notices", id));
      toast.success("Notice deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete notice");
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch(priority) {
      case "urgent": 
        return {
          card: "border-destructive/50 bg-destructive/5",
          badge: "bg-destructive/20 text-destructive border-destructive/30",
          icon: <ShieldAlert className="h-4 w-4 text-destructive" />
        };
      case "important": 
        return {
          card: "border-amber-500/50 bg-amber-500/5",
          badge: "bg-amber-500/20 text-amber-500 border-amber-500/30",
          icon: <AlertCircle className="h-4 w-4 text-amber-500" />
        };
      default: 
        return {
          card: "border-emerald-500/30 bg-emerald-500/5",
          badge: "bg-emerald-500/20 text-emerald-500 border-emerald-500/30",
          icon: <Info className="h-4 w-4 text-emerald-500" />
        };
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <BellRing className="h-8 w-8 text-primary" /> Notice Board
          </h1>
          <p className="text-muted-foreground mt-1">
            Official announcements and updates from campus administration.
          </p>
        </div>

        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="btn-post-notice" className="gap-2">
                <Plus className="h-4 w-4" /> Post Notice
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Post a New Notice</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter notice title" {...field} data-testid="input-notice-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Type your announcement here..." className="min-h-[120px]" {...field} data-testid="input-notice-content" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-priority">
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="important">Important</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isSubmitting} data-testid="btn-submit-notice">
                      {isSubmitting ? "Posting..." : "Post Notice"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4">
        {loading ? (
          <ListSkeleton count={4} />
        ) : notices.length === 0 ? (
          <Card className="border-dashed bg-card/50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <BellRing className="h-12 w-12 mb-4 opacity-20" />
              <h3 className="text-lg font-medium text-foreground mb-1">No notices found</h3>
              <p>Check back later for announcements.</p>
            </CardContent>
          </Card>
        ) : (
          <AnimatePresence>
            {notices.map((notice, i) => {
              const style = getPriorityStyle(notice.priority);
              return (
                <motion.div
                  key={notice.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className={`p-5 rounded-xl border ${style.card} backdrop-blur-sm relative group`}
                  data-testid={`notice-card-${notice.id}`}
                >
                  {isAdmin && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 hover:text-destructive"
                      onClick={() => handleDelete(notice.id)}
                      data-testid={`btn-delete-notice-${notice.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  
                  <div className="flex items-center gap-3 mb-3 pr-10">
                    <div className="p-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border">
                      {style.icon}
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">{notice.title}</h2>
                    <Badge variant="outline" className={style.badge}>
                      {notice.priority}
                    </Badge>
                  </div>
                  
                  <div className="pl-12">
                    <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed mb-4">
                      {notice.content}
                    </p>
                    <div className="flex items-center text-xs text-muted-foreground gap-2 font-medium">
                      <span>Posted by <span className="text-foreground/80">{notice.authorName}</span></span>
                      <span>•</span>
                      <span>
                        {notice.createdAt?.toDate 
                          ? formatDistanceToNow(notice.createdAt.toDate(), { addSuffix: true }) 
                          : "Just now"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
