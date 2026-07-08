import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Search, Edit3, Briefcase, GraduationCap, Code } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListSkeleton } from "@/components/LoadingSkeleton";

const profileSchema = z.object({
  department: z.string().min(1, "Department is required"),
  year: z.string().min(1, "Year is required"),
  bio: z.string().max(200, "Bio is too long"),
  skills: z.string(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const DEPARTMENTS = ["Computer Science", "Engineering", "Business", "Arts & Science", "Design"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate", "Alumni", "Faculty"];

export default function Portfolio() {
  const { user, userProfile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching users:", error);
      toast.error("Failed to load student portfolios");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      department: userProfile?.department || "",
      year: userProfile?.year || "",
      bio: userProfile?.bio || "",
      skills: userProfile?.skills?.join(", ") || "",
    },
  });

  // Update form if userProfile changes
  useEffect(() => {
    if (userProfile && !isEditModalOpen) {
      form.reset({
        department: userProfile.department || "",
        year: userProfile.year || "",
        bio: userProfile.bio || "",
        skills: userProfile.skills?.join(", ") || "",
      });
    }
  }, [userProfile, form, isEditModalOpen]);

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      const skillsArray = data.skills
        .split(",")
        .map(s => s.trim())
        .filter(s => s.length > 0);

      await updateDoc(doc(db, "users", user.uid), {
        department: data.department,
        year: data.year,
        bio: data.bio,
        skills: skillsArray,
      });
      
      toast.success("Profile updated successfully");
      setIsEditModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDetailModal = (u: any) => {
    setSelectedUser(u);
    setIsDetailModalOpen(true);
  };

  const filteredUsers = users.filter(u => {
    const q = searchQuery.toLowerCase();
    return (
      u.displayName?.toLowerCase().includes(q) ||
      u.department?.toLowerCase().includes(q) ||
      u.skills?.some((s: string) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Users className="h-8 w-8 text-emerald-500" /> Student Portfolios
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Discover peers, find collaborators, and showcase your skills.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, skill..." 
              className="pl-9 bg-background/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-users"
            />
          </div>
          
          <Button 
            className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto" 
            onClick={() => setIsEditModalOpen(true)}
            data-testid="btn-edit-profile"
          >
            <Edit3 className="h-4 w-4" /> Edit My Profile
          </Button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-edit-dept">
                            <SelectValue placeholder="Select dept" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-edit-year">
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short Bio</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Tell others a bit about yourself..." className="resize-none" {...field} data-testid="input-edit-bio"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="skills"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Skills & Interests</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. React, UI Design, Marketing" {...field} data-testid="input-edit-skills"/>
                    </FormControl>
                    <FormDescription>Comma-separated values</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700 text-white" data-testid="btn-save-profile">
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* User Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-border bg-card">
          {selectedUser && (
            <>
              <div className="h-24 w-full relative" style={{ backgroundColor: selectedUser.avatarColor || "hsl(var(--primary))" }}>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </div>
              <div className="px-6 pb-6 relative pt-12">
                <Avatar className="h-24 w-24 absolute -top-12 left-6 border-4 border-card text-2xl font-bold text-white shadow-xl" style={{ backgroundColor: selectedUser.avatarColor || "hsl(var(--primary))" }}>
                  <AvatarFallback className="bg-transparent">
                    {selectedUser.displayName?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">{selectedUser.displayName}</h2>
                    <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1">
                      <Briefcase className="h-3.5 w-3.5" /> {selectedUser.department} • {selectedUser.year}
                    </p>
                  </div>
                  {selectedUser.role === "admin" && (
                    <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                      Admin
                    </Badge>
                  )}
                </div>

                {selectedUser.bio ? (
                  <p className="text-foreground/90 text-sm leading-relaxed mb-6 bg-secondary/30 p-3 rounded-lg border border-border">
                    {selectedUser.bio}
                  </p>
                ) : (
                  <p className="text-muted-foreground text-sm italic mb-6">No bio provided.</p>
                )}

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                    <Code className="h-3.5 w-3.5" /> Skills & Expertise
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedUser.skills && selectedUser.skills.length > 0 ? (
                      selectedUser.skills.map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/20">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No skills listed.</span>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({length: 8}).map((_,i)=>(
            <Card key={i} className="h-64 animate-pulse bg-muted" />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <Card className="border-dashed bg-card/50">
          <CardContent className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Users className="h-12 w-12 mb-4 opacity-20" />
            <h3 className="text-lg font-medium text-foreground mb-1">No profiles found</h3>
            <p>Try adjusting your search terms.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredUsers.map((u, i) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card 
                  className="h-full flex flex-col hover-elevate transition-all cursor-pointer border-border hover:border-emerald-500/30 overflow-hidden group"
                  onClick={() => openDetailModal(u)}
                  data-testid={`user-card-${u.id}`}
                >
                  <div className="h-12 w-full transition-opacity group-hover:opacity-90" style={{ backgroundColor: u.avatarColor || "hsl(var(--primary))" }} />
                  <CardContent className="p-5 flex flex-col flex-1 relative pt-0">
                    <Avatar className="h-16 w-16 -mt-8 mb-3 border-4 border-card text-white font-bold shadow-sm" style={{ backgroundColor: u.avatarColor || "hsl(var(--primary))" }}>
                      <AvatarFallback className="bg-transparent">
                        {u.displayName?.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <h3 className="font-bold text-lg text-foreground leading-tight">{u.displayName}</h3>
                    <p className="text-xs text-muted-foreground flex flex-wrap gap-1 mt-1 mb-3">
                      <span>{u.department}</span>
                      <span>•</span>
                      <span>{u.year}</span>
                    </p>

                    <p className="text-sm text-muted-foreground line-clamp-2 flex-1 mb-4">
                      {u.bio || "No bio yet."}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {(u.skills || []).slice(0, 3).map((skill: string) => (
                        <span key={skill} className="text-[10px] px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full border border-border">
                          {skill}
                        </span>
                      ))}
                      {(u.skills?.length > 3) && (
                        <span className="text-[10px] px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full border border-border">
                          +{u.skills.length - 3}
                        </span>
                      )}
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
