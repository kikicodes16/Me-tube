import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { Video } from "@shared/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Play } from "lucide-react";
import { motion } from "framer-motion";

interface VideoCardProps {
  video: Video & { user: { username: string; profileImageUrl: string | null } };
}

export function VideoCard({ video }: VideoCardProps) {
  return (
    <Link href={`/video/${video.id}`}>
      <motion.div 
        whileHover={{ y: -4 }}
        className="group cursor-pointer flex flex-col gap-3"
      >
        {/* Thumbnail */}
        <div className="relative aspect-video rounded-xl overflow-hidden bg-muted">
          {video.thumbnailUrl ? (
            <img 
              src={video.thumbnailUrl} 
              alt={video.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
              <Play className="w-12 h-12 opacity-50" />
            </div>
          )}
          
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
            <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center text-white shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="flex gap-3 px-1">
          <Avatar className="w-9 h-9 border border-border/50">
            <AvatarImage src={video.user.profileImageUrl || undefined} />
            <AvatarFallback>{video.user.username[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold leading-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {video.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1 hover:text-foreground transition-colors">
              {video.user.username}
            </p>
            <div className="flex items-center text-xs text-muted-foreground mt-0.5 gap-1">
              <span>{video.views} views</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
