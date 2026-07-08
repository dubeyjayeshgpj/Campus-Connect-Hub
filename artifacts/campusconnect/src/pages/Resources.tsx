import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Search, UploadCloud, DownloadCloud, FileText, Trash2, Filter } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListSkeleton } from "@/components/LoadingSkeleton";

const resourceSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  category: z.string().min(1, "Please select a category"),
  subject: z.string().min(2, "Subject is required"),
  link: z.string().url("Must be a valid URL (e.g. Google Drive, Dropbox link)"),
});

type ResourceFormValues = z.infer<typeof resourceSchema>;

const CATEGORIES = ["All", "Notes", "Tutorial", "Assignment", "Reference"];

export default function Resources() {
  const { user, userProfile, isAdmin } = useAuth();
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const q = query(collection(db, "resources"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setResources(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching resources:", error);
      toast.error("Failed to load resources");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const form = useForm<ResourceFormValues>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      subject: "",
      link: "",
    },
  });

  const onSubmit = async (data: ResourceFormValues) => {
    if (!user || !userProfile) return;
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "resources"), {
        ...data,
        uploaderName: userProfile.displayName,
        uploaderId: user.uid,
        createdAt: serverTimestamp(),
      });
      toast.success("Resource shared successfully");
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error(error);
      toast.error("Failed to share resource");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, uploaderId: string) => {
    if (!isAdmin && user?.uid !== uploaderId) return;
    try {
      await deleteDoc(doc(db, "resources", id));
      toast.success("Resource deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete resource");
    }
  };

  const filteredResources = resources.filter(res => {
    const matchesSearch = 
      res.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      res.subject?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = activeCategory === "All" || res.category === activeCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category: string) => {
    switch(category) {
      case "Notes": return "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
      case "Tutorial": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "Assignment": return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      case "Reference": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default: return "bg-primary/10 text-primary border-primary/20";
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-amber-500" /> Resource Hub
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Access and share study materials, notes, and references.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-amber-600 hover:bg-amber-700 text-white w-full md:w-auto" data-testid="btn-share-resource">
              <UploadCloud className="h-4 w-4" /> Share Resource
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Share a Resource</DialogTitle>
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
                        <Input placeholder="e.g. Midterm Study Guide" {...field} data-testid="input-res-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. CS101" {...field} data-testid="input-res-subject" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-res-category">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CATEGORIES.filter(c => c !== "All").map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="What does this resource cover?" className="resize-none" {...field} data-testid="input-res-desc" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="link"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Link (URL)</FormLabel>
                      <FormControl>
                        <Input type="url" placeholder="https://drive.google.com/..." {...field} data-testid="input-res-link" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700 text-white" data-testid="btn-submit-res">
                    {isSubmitting ? "Sharing..." : "Share Resource"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-4 items-center">
        <Tabs defaultValue="All" value={activeCategory} onValueChange={setActiveCategory} className="w-full sm:w-auto overflow-x-auto">
          <TabsList className="bg-secondary/50 border border-border w-max">
            {CATEGORIES.map(category => (
              <TabsTrigger key={category} value={category} data-testid={`tab-cat-${category.toLowerCase()}`}>
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search resources..." 
            className="pl-9 bg-background/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-res"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ListSkeleton count={6} />
        </div>
      ) : filteredResources.length === 0 ? (
        <Card className="border-dashed bg-card/50">
          <CardContent className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <FileText className="h-12 w-12 mb-4 opacity-20" />
            <h3 className="text-lg font-medium text-foreground mb-1">No resources found</h3>
            <p>Try adjusting your filters or share a new resource.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredResources.map((res, i) => (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="h-full flex flex-col hover-elevate transition-all group border-border/60 hover:border-amber-500/30">
                  <CardContent className="p-5 flex flex-col h-full relative">
                    {(isAdmin || user?.uid === res.uploaderId) && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-3 right-3 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(res.id, res.uploaderId)}
                        title="Delete resource"
                        data-testid={`btn-delete-res-${res.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}

                    <div className="flex gap-2 mb-3 pr-8">
                      <Badge variant="outline" className={getCategoryColor(res.category)}>
                        {res.category}
                      </Badge>
                      <Badge variant="secondary" className="bg-secondary/50">
                        {res.subject}
                      </Badge>
                    </div>

                    <h3 className="text-lg font-semibold mb-2 text-foreground line-clamp-1 group-hover:text-amber-500 transition-colors" title={res.title}>
                      {res.title}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground mb-6 line-clamp-2 flex-1">
                      {res.description}
                    </p>

                    <div className="mt-auto space-y-4">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Shared by <span className="font-medium text-foreground/80">{res.uploaderName}</span></span>
                        <span>
                          {res.createdAt?.toDate 
                            ? formatDistanceToNow(res.createdAt.toDate(), { addSuffix: true }) 
                            : "Just now"}
                        </span>
                      </div>

                      <Button 
                        asChild 
                        className="w-full gap-2 bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white border border-amber-500/20 transition-all"
                      >
                        <a href={res.link} target="_blank" rel="noopener noreferrer" data-testid={`link-res-${res.id}`}>
                          <DownloadCloud className="h-4 w-4" /> Access Resource
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
