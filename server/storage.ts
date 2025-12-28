import { videos, comments, type Video, type InsertVideo, type Comment, type InsertComment, users } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth/storage";

export interface IStorage extends IAuthStorage {
  getVideos(): Promise<(Video & { user: typeof users.$inferSelect })[]>;
  getVideo(id: number): Promise<(Video & { user: typeof users.$inferSelect }) | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;
  getComments(videoId: number): Promise<(Comment & { user: typeof users.$inferSelect })[]>;
  createComment(comment: InsertComment): Promise<Comment>;
}

export class DatabaseStorage implements IStorage {
  // Auth methods delegating to authStorage
  getUser(id: string) { return authStorage.getUser(id); }
  upsertUser(user: any) { return authStorage.upsertUser(user); }

  async getVideos() {
    return db.query.videos.findMany({
      orderBy: desc(videos.createdAt),
      with: { user: true }
    });
  }

  async getVideo(id: number) {
    return db.query.videos.findFirst({
      where: eq(videos.id, id),
      with: { user: true }
    });
  }

  async createVideo(video: InsertVideo) {
    const [newVideo] = await db.insert(videos).values(video).returning();
    return newVideo;
  }

  async getComments(videoId: number) {
    return db.query.comments.findMany({
      where: eq(comments.videoId, videoId),
      orderBy: desc(comments.createdAt),
      with: { user: true }
    });
  }

  async createComment(comment: InsertComment) {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }
}

export const storage = new DatabaseStorage();
