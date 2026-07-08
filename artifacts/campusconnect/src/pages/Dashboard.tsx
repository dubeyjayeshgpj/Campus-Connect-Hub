import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import { Users, BookOpen, MessageSquare, BellRing, FileText, Briefcase, Clock, CalendarDays, ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function Dashboard() {
  const { userProfile, isAdmin } = useAuth();
  const [stats, setStats] = useState({ notices: 0, doubts: 0, resources: 0, users: 0 });
  
  const [recentNotices, setRecentNotices] = useState<any[]>([]);
  const [recentDoubts, setRecentDoubts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Quick snapshot counts (Not recommended for massive collections, but okay for this scale)
    const unsubNotices = onSnapshot(collection(db, "notices"), (snap) => {
      setStats(s => ({ ...s, notices: snap.size }));
    });
    const unsubDoubts = onSnapshot(collection(db, "doubts"), (snap) => {
      setStats(s => ({ ...s, doubts: snap.size }));
    });
    const unsubResources = onSnapshot(collection(db, "resources"), (snap) => {
      setStats(s => ({ ...s, resources: snap.size }));
    });
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setStats(s => ({ ...s, users: snap.size }));
    });

    // Recent Notices
    const noticesQ = query(collection(db, "notices"), orderBy("createdAt", "desc"), limit(3));
    const unsubRecentNotices = onSnapshot(noticesQ, (snap) => {
      setRecentNotices(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Recent Doubts
    const doubtsQ = query(collection(db, "doubts"), orderBy("createdAt", "desc"), limit(3));
    const unsubRecentDoubts = onSnapshot(doubtsQ, (snap) => {
      setRecentDoubts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubNotices();
      unsubDoubts();
      unsubResources();
      unsubUsers();
      unsubRecentNotices();
      unsubRecentDoubts();
    };
  }, []);

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case "urgent": return "bg-destructive/20 text-destructive border-destructive/30";
      case "important": return "bg-amber-500/20 text-amber-500 border-amber-500/30";
      default: return "bg-emerald-500/20 text-emerald-500 border-emerald-500/30";
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-card border border-border p-8"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, {userProfile?.displayName?.split(" ")[0]}
            </h1>
            {isAdmin && (
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                Admin
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Here's what's happening around campus today. Stay connected and keep learning.
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <Card className="bg-card hover-elevate transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Notices</CardTitle>
            <BellRing className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.notices}</div>
            <p className="text-xs text-muted-foreground mt-1">Campus announcements</p>
          </CardContent>
        </Card>

        <Card className="bg-card hover-elevate transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Doubts</CardTitle>
            <MessageSquare className="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.doubts}</div>
            <p className="text-xs text-muted-foreground mt-1">Forum discussions</p>
          </CardContent>
        </Card>

        <Card className="bg-card hover-elevate transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resources</CardTitle>
            <BookOpen className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.resources}</div>
            <p className="text-xs text-muted-foreground mt-1">Shared study materials</p>
          </CardContent>
        </Card>

        <Card className="bg-card hover-elevate transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Students</CardTitle>
            <Users className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.users}</div>
            <p className="text-xs text-muted-foreground mt-1">Connected peers</p>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notices */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <BellRing className="h-5 w-5 text-primary" /> Recent Notices
            </h2>
            <Link href="/notices">
              <span className="text-sm text-primary hover:underline flex items-center cursor-pointer">
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </span>
            </Link>
          </div>

          {loading ? (
            <ListSkeleton count={3} />
          ) : recentNotices.length > 0 ? (
            <div className="space-y-3">
              {recentNotices.map((notice) => (
                <div key={notice.id} className="p-4 rounded-xl border border-border bg-card hover:bg-card/80 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-foreground line-clamp-1">{notice.title}</h3>
                    <Badge variant="outline" className={getPriorityColor(notice.priority)}>
                      {notice.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {notice.content}
                  </p>
                  <div className="flex items-center text-xs text-muted-foreground gap-4">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {notice.authorName}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {notice.createdAt?.toDate ? formatDistanceToNow(notice.createdAt.toDate(), { addSuffix: true }) : "Just now"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="border-dashed bg-card/50">
              <CardContent className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <FileText className="h-8 w-8 mb-2 opacity-50" />
                <p>No notices yet</p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Recent Doubts */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-cyan-500" /> Active Discussions
            </h2>
            <Link href="/forum">
              <span className="text-sm text-cyan-500 hover:underline flex items-center cursor-pointer">
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </span>
            </Link>
          </div>

          {loading ? (
            <ListSkeleton count={3} />
          ) : recentDoubts.length > 0 ? (
            <div className="space-y-3">
              {recentDoubts.map((doubt) => (
                <Link href={`/forum/${doubt.id}`} key={doubt.id}>
                  <div className="p-4 rounded-xl border border-border bg-card hover:border-cyan-500/50 hover:bg-card/80 transition-all cursor-pointer group">
                    <h3 className="font-semibold text-foreground group-hover:text-cyan-400 transition-colors line-clamp-1 mb-2">{doubt.title}</h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {(doubt.tags || []).slice(0, 3).map((tag: string) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {doubt.authorName}</span>
                      <span className="flex items-center gap-1 bg-muted px-2 py-0.5 rounded-full">
                        <MessageSquare className="h-3 w-3" /> {doubt.replyCount || 0} replies
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="border-dashed bg-card/50">
              <CardContent className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mb-2 opacity-50" />
                <p>No active discussions</p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
