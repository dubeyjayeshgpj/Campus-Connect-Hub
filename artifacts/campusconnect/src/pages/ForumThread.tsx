import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { 
  doc, 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  increment, 
  updateDoc 
} from "firebase/firestore";
import { motion } from "framer-motion";
import { ArrowLeft, MessageSquare, Clock, Users, Hash, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";

const replySchema = z.object({
  content: z.string().min(2, "Reply cannot be empty").max(1000, "Reply is too long"),
});

type ReplyFormValues = z.infer<typeof replySchema>;

export default function ForumThread() {
  const [, params] = useRoute("/forum/:id");
  const threadId = params?.id;
  const { user, userProfile } = useAuth();
  
  const [thread, setThread] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ReplyFormValues>({
    resolver: zodResolver(replySchema),
    defaultValues: {
      content: "",
    },
  });

  useEffect(() => {
    if (!threadId) return;

    // Subscribe to thread details
    const unsubscribeThread = onSnapshot(doc(db, "doubts", threadId), (docSnap) => {
      if (docSnap.exists()) {
        setThread({ id: docSnap.id, ...docSnap.data() });
      } else {
        setThread(null);
      }
      setLoading(false);
    }, (err) => {
      console.error(err);
      toast.error("Failed to load thread");
      setLoading(false);
    });

    // Subscribe to replies
    const repliesRef = collection(db, "doubts", threadId, "replies");
    const q = query(repliesRef, orderBy("createdAt", "asc"));
    
    const unsubscribeReplies = onSnapshot(q, (snapshot) => {
      setReplies(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeThread();
      unsubscribeReplies();
    };
  }, [threadId]);

  const onSubmit = async (data: ReplyFormValues) => {
    if (!user || !userProfile || !threadId) return;
    
    setIsSubmitting(true);
    try {
      // Add reply to subcollection
      const repliesRef = collection(db, "doubts", threadId, "replies");
      await addDoc(repliesRef, {
        content: data.content,
        authorName: userProfile.displayName,
        authorId: user.uid,
        createdAt: serverTimestamp(),
      });
      
      // Increment reply count on parent document
      await updateDoc(doc(db, "doubts", threadId), {
        replyCount: increment(1)
      });
      
      form.reset();
      toast.success("Reply posted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to post reply");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="h-8 w-24 bg-muted animate-pulse rounded" />
        <div className="h-40 bg-muted animate-pulse rounded-xl" />
        <div className="space-y-4">
          <div className="h-24 bg-muted animate-pulse rounded-xl" />
          <div className="h-24 bg-muted animate-pulse rounded-xl" />
        </div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center py-20 text-center">
        <MessageSquare className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
        <h2 className="text-2xl font-bold mb-2">Thread not found</h2>
        <p className="text-muted-foreground mb-6">This discussion may have been deleted or doesn't exist.</p>
        <Link href="/forum">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Forum
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20 space-y-8">
      <Link href="/forum">
        <Button variant="ghost" className="gap-2 -ml-4 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Forum
        </Button>
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-4 text-foreground">
            {thread.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8 border-b border-border pb-6">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-primary/20 text-primary text-xs">
                  {thread.authorName?.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-foreground">{thread.authorName}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" /> 
              {thread.createdAt?.toDate 
                ? formatDistanceToNow(thread.createdAt.toDate(), { addSuffix: true }) 
                : "Just now"}
            </div>
            <span>•</span>
            <div className="flex flex-wrap gap-2">
              {(thread.tags || []).map((tag: string) => (
                <span key={tag} className="flex items-center text-xs px-2 py-0.5 rounded-md bg-secondary/50 text-secondary-foreground border border-border">
                  <Hash className="h-3 w-3 mr-0.5 opacity-50" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="prose prose-invert max-w-none text-foreground leading-relaxed whitespace-pre-wrap">
            {thread.description}
          </div>
        </div>
      </motion.div>

      <div className="space-y-6">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-cyan-500" /> 
          Replies ({replies.length})
        </h3>
        
        <div className="space-y-4">
          {replies.map((reply, i) => (
            <motion.div 
              key={reply.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card/50 border border-border rounded-xl p-5"
            >
              <div className="flex items-start gap-4">
                <Avatar className="h-10 w-10 border border-border mt-1">
                  <AvatarFallback className="bg-secondary text-secondary-foreground">
                    {reply.authorName?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm text-foreground">{reply.authorName}</span>
                    <span className="text-xs text-muted-foreground">
                      {reply.createdAt?.toDate 
                        ? formatDistanceToNow(reply.createdAt.toDate(), { addSuffix: true }) 
                        : "Just now"}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                    {reply.content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
          
          {replies.length === 0 && (
            <div className="text-center py-10 bg-card/30 rounded-xl border border-dashed border-border">
              <p className="text-muted-foreground">No replies yet. Be the first to help out!</p>
            </div>
          )}
        </div>
      </div>

      <div className="sticky bottom-4 z-10 pt-4">
        <Card className="shadow-lg border-primary/20 bg-card/95 backdrop-blur-md">
          <CardContent className="p-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-end gap-3">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Textarea 
                          placeholder="Type your reply here..." 
                          className="min-h-[60px] resize-none border-primary/20 focus-visible:ring-cyan-500" 
                          {...field} 
                          data-testid="input-reply-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="bg-cyan-600 hover:bg-cyan-700 h-[60px] w-[60px] rounded-xl"
                  data-testid="btn-submit-reply"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
