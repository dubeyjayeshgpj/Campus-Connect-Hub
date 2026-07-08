import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Plus, Search, Tag, Users, Clock, Hash } from "lucide-react";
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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { Card, CardContent } from "@/components/ui/card";

const doubtSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  tags: z.string().min(2, "Add at least one tag"),
});

type DoubtFormValues = z.infer<typeof doubtSchema>;

export default function Forum() {
  const { user, userProfile } = useAuth();
  const [doubts, setDoubts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const q = query(collection(db, "doubts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setDoubts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching doubts:", error);
      toast.error("Failed to load forum discussions");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const form = useForm<DoubtFormValues>({
    resolver: zodResolver(doubtSchema),
    defaultValues: {
      title: "",
      description: "",
      tags: "",
    },
  });

  const onSubmit = async (data: DoubtFormValues) => {
    if (!user || !userProfile) return;
    
    setIsSubmitting(true);
    try {
      const tagsArray = data.tags.split(",").map(t => t.trim()).filter(t => t.length > 0);
      
      await addDoc(collection(db, "doubts"), {
        title: data.title,
        description: data.description,
        tags: tagsArray,
        authorName: userProfile.displayName,
        authorId: user.uid,
        replyCount: 0,
        createdAt: serverTimestamp(),
      });
      
      toast.success("Question posted successfully");
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error(error);
      toast.error("Failed to post question");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDoubts = doubts.filter(doubt => {
    const query = searchQuery.toLowerCase();
    return (
      doubt.title?.toLowerCase().includes(query) ||
      doubt.description?.toLowerCase().includes(query) ||
      doubt.tags?.some((tag: string) => tag.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-cyan-500" /> Doubt Forum
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Ask questions, share knowledge, and collaborate with your peers.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search discussions..." 
              className="pl-9 bg-background/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-forum"
            />
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-cyan-600 hover:bg-cyan-700 text-white w-full sm:w-auto" data-testid="btn-ask-question">
                <Plus className="h-4 w-4" /> Ask Question
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Ask a Question</DialogTitle>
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
                          <Input placeholder="e.g. How does React useEffect handle dependencies?" {...field} data-testid="input-question-title" />
                        </FormControl>
                        <FormDescription>Be specific and imagine you're asking a question to another person.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Details</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Include all the information someone would need to answer your question..." 
                            className="min-h-[150px]" 
                            {...field} 
                            data-testid="input-question-desc"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tags</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. react, javascript, frontend" {...field} data-testid="input-question-tags" />
                        </FormControl>
                        <FormDescription>Comma-separated list of topics.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isSubmitting} className="bg-cyan-600 hover:bg-cyan-700 text-white" data-testid="btn-submit-question">
                      {isSubmitting ? "Posting..." : "Post Question"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <ListSkeleton count={5} />
        ) : filteredDoubts.length === 0 ? (
          <Card className="border-dashed bg-card/50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
              <h3 className="text-lg font-medium text-foreground mb-1">No discussions found</h3>
              <p>{searchQuery ? "Try adjusting your search terms." : "Be the first to ask a question!"}</p>
            </CardContent>
          </Card>
        ) : (
          <AnimatePresence>
            {filteredDoubts.map((doubt, i) => (
              <motion.div
                key={doubt.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/forum/${doubt.id}`}>
                  <div 
                    className="p-5 rounded-xl border border-border bg-card hover:bg-card/80 hover:border-cyan-500/30 transition-all cursor-pointer group"
                    data-testid={`forum-card-${doubt.id}`}
                  >
                    <div className="flex flex-col md:flex-row gap-4">
                      {/* Left stats column */}
                      <div className="flex md:flex-col items-center md:items-end justify-start gap-4 md:gap-1 md:w-24 shrink-0 text-sm">
                        <div className="flex items-center gap-1 text-cyan-500 font-medium bg-cyan-500/10 px-2.5 py-1 rounded-md">
                          <span>{doubt.replyCount || 0}</span>
                          <span className="text-xs">replies</span>
                        </div>
                      </div>

                      {/* Main content */}
                      <div className="flex-1 min-w-0">
                        <h2 className="text-lg font-semibold tracking-tight text-foreground group-hover:text-cyan-400 transition-colors mb-2 line-clamp-1">
                          {doubt.title}
                        </h2>
                        <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                          {doubt.description}
                        </p>
                        
                        <div className="flex flex-wrap items-center justify-between gap-4 mt-auto">
                          <div className="flex flex-wrap gap-2">
                            {(doubt.tags || []).map((tag: string) => (
                              <span key={tag} className="flex items-center text-xs px-2 py-1 rounded-md bg-secondary/50 text-secondary-foreground border border-border">
                                <Hash className="h-3 w-3 mr-0.5 opacity-50" />
                                {tag}
                              </span>
                            ))}
                          </div>
                          
                          <div className="flex items-center text-xs text-muted-foreground gap-3 shrink-0">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" /> {doubt.authorName}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" /> 
                              {doubt.createdAt?.toDate 
                                ? formatDistanceToNow(doubt.createdAt.toDate(), { addSuffix: true }) 
                                : "Just now"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
