import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { prepareImageUpload } from "@/lib/image-upload";
import { deleteMediaImage, listMediaImages, resolveMediaUrl, type MediaItem, uploadMediaImage } from "@/lib/media";

interface ImagePickerFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
}

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const ImagePickerField = ({ label = "Image", value, onChange }: ImagePickerFieldProps) => {
  const [open, setOpen] = useState(false);
  const [images, setImages] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadImages = async () => {
    setLoading(true);
    try {
      setImages(await listMediaImages());
    } catch (error) {
      console.error(error);
      toast.error("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      loadImages();
    }
  }, [open]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const preparedFile = await prepareImageUpload(file);
      const item = await uploadMediaImage(preparedFile);
      setImages((current) => [item, ...current]);
      onChange(item.url);
      toast.success("Image uploaded");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to upload image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Delete this image from the media library?")) return;

    setDeletingName(name);
    try {
      await deleteMediaImage(name);
      setImages((current) => current.filter((item) => item.name !== name));
      if (value.includes(name)) {
        onChange("");
      }
      toast.success("Image deleted");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to delete image");
    } finally {
      setDeletingName(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label className="block text-sm font-medium text-ink">
          {label}
        </label>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <ImagePlus className="w-4 h-4 mr-2" />
          Media Library
        </Button>
      </div>

      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Select from media library or paste image URL"
      />

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-hairline-variant bg-periwinkle">
          <img src={resolveMediaUrl(value)} alt="Selected" className="h-48 w-full object-cover" />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="absolute right-3 top-3"
            onClick={() => onChange("")}
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Media Library</DialogTitle>
            <DialogDescription>
              Upload once, then reuse the image across portfolio, services, and blog entries.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-navy-dim bg-periwinkle p-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUpload}
              />
              <Button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                {uploading ? "Uploading..." : "Upload Image"}
              </Button>
              <p className="text-sm text-ink-variant">Large raster images will be compressed automatically before upload.</p>
            </div>

            <ScrollArea className="h-[420px] pr-4">
              {loading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((item) => (
                    <div key={item} className="overflow-hidden glass-panel rounded-2xl">
                      <div className="h-40 animate-pulse bg-periwinkle" />
                      <div className="space-y-2 p-3">
                        <div className="h-4 w-2/3 animate-pulse rounded bg-periwinkle" />
                        <div className="h-3 w-1/3 animate-pulse rounded bg-periwinkle" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : images.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-sm text-ink-variant">
                  No images yet. Upload your first file here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {images.map((image) => {
                    const isSelected = value === image.url;
                    const isDeleting = deletingName === image.name;

                    return (
                      <div
                        key={image.name}
                        className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                          isSelected ? "border-navy ring-2 ring-navy/15" : "border-hairline-variant"
                        }`}
                      >
                        <img src={image.url} alt={image.name} className="h-40 w-full object-cover" />
                        <div className="space-y-3 p-3">
                          <div>
                            <p className="truncate text-sm font-medium text-ink">{image.name}</p>
                            <p className="text-xs text-ink-variant">{formatFileSize(image.size)}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              size="sm"
                              className="flex-1"
                              onClick={() => {
                                onChange(image.url);
                                setOpen(false);
                              }}
                            >
                              Use Image
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(image.name)}
                              disabled={isDeleting}
                            >
                              {isDeleting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ImagePickerField;
