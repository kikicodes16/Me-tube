import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVideoSchema, type InsertVideo } from "@shared/schema";
import { useCreateVideo } from "@/hooks/use-videos";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UploadDropzone } from "@/components/UploadDropzone";
import { Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// Create a client-side schema that includes valid URLs
const formSchema = insertVideoSchema.extend({
  url: z.string().min(1, "Video file is required"),
  thumbnailUrl: z.string().min(1, "Thumbnail is required"),
  // We'll handle views/userId on backend
  views: z.number().default(0),
  userId: z.string().optional(), 
});

export default function Upload() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createVideo = useCreateVideo();
  
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      url: "",
      thumbnailUrl: "",
      views: 0,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createVideo.mutate(values, {
      onSuccess: () => {
        toast({
          title: "Success!",
          description: "Your video has been published.",
        });
        setLocation("/");
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  if (authLoading) return null;
  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-8">
        <div className="mb-8 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-display font-bold">Upload Video</h1>
            <p className="text-muted-foreground">Share your creation with the world</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Video Upload */}
              <div className="space-y-2">
                <FormLabel>Video File</FormLabel>
                <UploadDropzone
                  type="video"
                  label="Upload Video"
                  accept="video/*"
                  currentUrl={videoUrl}
                  onUploadComplete={(url) => {
                    setVideoUrl(url);
                    form.setValue("url", url);
                    form.clearErrors("url");
                  }}
                  className="h-64"
                />
                {form.formState.errors.url && (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.url.message}
                  </p>
                )}
              </div>

              {/* Thumbnail Upload */}
              <div className="space-y-2">
                <FormLabel>Thumbnail</FormLabel>
                <UploadDropzone
                  type="image"
                  label="Upload Thumbnail"
                  accept="image/*"
                  currentUrl={thumbnailUrl}
                  onUploadComplete={(url) => {
                    setThumbnailUrl(url);
                    form.setValue("thumbnailUrl", url);
                    form.clearErrors("thumbnailUrl");
                  }}
                  className="h-64"
                />
                {form.formState.errors.thumbnailUrl && (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.thumbnailUrl.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-6 bg-card p-6 rounded-xl border border-border/50">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Give your video a catchy title" className="text-lg font-medium" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="What's your video about?" 
                        className="min-h-[150px] resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="ghost" onClick={() => setLocation("/")}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                size="lg" 
                className="min-w-[150px]"
                disabled={createVideo.isPending || !videoUrl || !thumbnailUrl}
              >
                {createVideo.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  "Publish Video"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
