import { useVideos } from "@/hooks/use-videos";
import { useAuth } from "@/hooks/use-auth";
import { VideoCard } from "@/components/VideoCard";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Loader2, Video as VideoIcon } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: videos, isLoading, error } = useVideos();
  const { isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center text-destructive">
            <VideoIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold">Failed to load videos</h2>
          <p className="text-muted-foreground max-w-md">
            Something went wrong while fetching the feed. Please try again later.
          </p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated && (!videos || videos.length === 0)) {
    // Landing state for empty DB / Logged out
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8 text-center px-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 max-w-2xl"
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tighter bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
              Share your world.
            </h1>
            <p className="text-xl text-muted-foreground">
              The premium platform for creators. High quality video hosting, 
              community features, and a stunning interface.
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Button size="lg" className="h-12 px-8 text-lg rounded-full" onClick={() => window.location.href = "/api/login"}>
                Get Started
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8 text-lg rounded-full">
                Explore Demo
              </Button>
            </div>
          </motion.div>
          
          {/* Decorative Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] -z-10 rounded-full opacity-50 pointer-events-none" />
        </div>
      </Layout>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
            <VideoIcon className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold">No videos yet</h2>
          <p className="text-muted-foreground">Be the first to upload something!</p>
          <Button onClick={() => window.location.href = "/upload"}>
            Upload Video
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {!isAuthenticated && (
          <div className="relative rounded-3xl bg-gradient-to-br from-primary/20 to-secondary p-8 md:p-12 overflow-hidden mb-12">
            <div className="relative z-10 max-w-xl space-y-4">
              <h1 className="text-4xl md:text-5xl font-display font-bold">Welcome to StreamUI</h1>
              <p className="text-lg text-white/80">
                Join our community of creators and start sharing your moments today.
              </p>
              <Button size="lg" onClick={() => window.location.href = "/api/login"}>
                Join Now
              </Button>
            </div>
            <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-background/50 to-transparent" />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
