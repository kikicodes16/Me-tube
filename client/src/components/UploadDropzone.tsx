import { useCallback } from "react";
import { useUpload } from "@/hooks/use-upload";
import { UploadCloud, Loader2, CheckCircle, FileVideo, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadDropzoneProps {
  type: "video" | "image";
  label: string;
  accept: string;
  onUploadComplete: (url: string) => void;
  className?: string;
  currentUrl?: string;
}

export function UploadDropzone({ 
  type, 
  label, 
  accept, 
  onUploadComplete, 
  className,
  currentUrl 
}: UploadDropzoneProps) {
  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (response) => {
      // Construct the full public URL from the object path
      // Assuming public bucket is configured, otherwise use presigned GET or similar
      // For this app, we'll assume the path returned is usable or relative
      onUploadComplete(response.objectPath); 
    }
  });

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  }, [uploadFile]);

  return (
    <div className={cn(
      "relative border-2 border-dashed rounded-xl transition-all duration-200 group overflow-hidden",
      isUploading ? "border-primary/50 bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
      currentUrl ? "border-solid border-primary/20" : "",
      className
    )}>
      <input
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={isUploading}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
      />
      
      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[200px]">
        {isUploading ? (
          <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
            <div className="relative w-16 h-16">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  className="stroke-muted"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  className="stroke-primary transition-all duration-300 ease-out"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={175.93} // 2 * pi * 28
                  strokeDashoffset={175.93 * (1 - progress / 100)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                {Math.round(progress)}%
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground animate-pulse">
              Uploading {type}...
            </p>
          </div>
        ) : currentUrl ? (
          <div className="flex flex-col items-center gap-4 w-full h-full">
            {type === "image" ? (
              <img src={`/api/objects${currentUrl}`} alt="Thumbnail preview" className="w-full h-48 object-cover rounded-md" />
            ) : (
              <div className="w-full h-48 bg-black/50 rounded-md flex items-center justify-center text-primary-foreground">
                <FileVideo className="w-16 h-16" />
              </div>
            )}
            <div className="flex items-center gap-2 text-primary font-medium bg-primary/10 px-4 py-2 rounded-full">
              <CheckCircle className="w-4 h-4" />
              <span>{type === "video" ? "Video" : "Thumbnail"} Ready</span>
            </div>
            <p className="text-xs text-muted-foreground">Click or drop to replace</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 group-hover:scale-105 transition-transform duration-200">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
              {type === "video" ? <FileVideo className="w-8 h-8" /> : <ImageIcon className="w-8 h-8" />}
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-lg">{label}</p>
              <p className="text-sm text-muted-foreground">
                Drag & drop or click to browse
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
