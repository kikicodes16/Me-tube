import { useParams, Link } from "wouter";
import ReactPlayer from "react-player";
import { formatDistanceToNow } from "date-fns";
import { useVideo } from "@/hooks/use-videos";
import { useComments, useCreateComment } from "@/hooks/use-comments";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Loader2, Send, ThumbsUp, Share2, User } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function VideoDetail() {
  const { id } = useParams();
  const videoId = Number(id);
  const { data: video, isLoading: videoLoading } = useVideo(videoId);
  const { data: comments, isLoading: commentsLoading } = useComments(videoId);
  const { mutate: postComment, isPending: isPosting } = useCreateComment();
  const { isAuthenticated, user } = useAuth();
  
  const [commentText, setCommentText] = useState("");

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    postComment({ videoId, content: commentText }, {
      onSuccess: () => setCommentText("")
    });
  };

  if (videoLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[80vh]">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!video) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
          <h2 className="text-2xl font-bold">Video not found</h2>
          <Link href="/">
            <Button variant="link">Return Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Player Wrapper */}
          <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
             {/* Note: ReactPlayer handles various URLs. For our object storage, we use the public path */}
             <ReactPlayer 
               url={`/api/objects${video.url}`} 
               width="100%" 
               height="100%" 
               controls 
               playing 
               light={video.thumbnailUrl ? `/api/objects${video.thumbnailUrl}` : false}
               playIcon={
                 <div className="w-20 h-20 bg-primary/90 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-sm transition-transform hover:scale-110">
                   <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                 </div>
               }
             />
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl md:text-3xl font-display font-bold leading-tight">
              {video.title}
            </h1>
            
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 border border-border">
                  <AvatarImage src={video.user.profileImageUrl || undefined} />
                  <AvatarFallback>{video.user.username[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{video.user.username}</h3>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="rounded-full gap-2">
                  <ThumbsUp className="w-4 h-4" />
                  Like
                </Button>
                <Button variant="secondary" size="sm" className="rounded-full gap-2">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
              </div>
            </div>

            <div className="bg-muted/30 rounded-xl p-4 text-sm whitespace-pre-wrap leading-relaxed">
              <div className="font-medium text-foreground mb-1">{video.views} views</div>
              {video.description}
            </div>
          </div>

          <Separator className="my-8" />

          {/* Comments Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold">Comments</h3>
            
            {isAuthenticated ? (
              <form onSubmit={handleComment} className="flex gap-4">
                <Avatar className="w-10 h-10 border border-border">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback>{user?.username?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[80px] bg-muted/30 resize-none"
                  />
                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={isPosting || !commentText.trim()}
                      className="rounded-full"
                    >
                      {isPosting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                      Comment
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="bg-muted/30 rounded-xl p-6 text-center">
                <p className="text-muted-foreground mb-4">Log in to join the discussion</p>
                <Button onClick={() => window.location.href = "/api/login"} variant="outline">
                  Log In
                </Button>
              </div>
            )}

            <div className="space-y-6 pt-4">
              {commentsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : comments?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No comments yet.</p>
              ) : (
                comments?.map((comment) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={comment.id} 
                    className="flex gap-4"
                  >
                    <Avatar className="w-10 h-10 border border-border">
                      <AvatarImage src={comment.user.profileImageUrl || undefined} />
                      <AvatarFallback>{comment.user.username[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{comment.user.username}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-foreground/90">{comment.content}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Suggestions (Static for now) */}
        <div className="hidden lg:block space-y-4">
          <h3 className="font-bold text-lg px-2">Up Next</h3>
          {/* In a real app, this would be a filtered list of videos */}
          <div className="p-4 bg-muted/30 rounded-xl text-center text-muted-foreground text-sm">
            More videos from {video.user.username} coming soon...
          </div>
        </div>
      </div>
    </Layout>
  );
}
