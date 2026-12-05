import { useEffect, useState } from "react";
import { Images, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prepareImageUpload } from "@/lib/image-upload";
import { deleteMediaImage, listMediaImages, type MediaItem, uploadMediaImage } from "@/lib/media";

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const MediaLibrary = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      setItems(await listMediaImages());
    } catch (error) {
      console.error(error);
      toast.error("Failed to load media library");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const preparedFile = await prepareImageUpload(file);
      const item = await uploadMediaImage(preparedFile);
      setItems((current) => [item, ...current]);
      toast.success("Image uploaded");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to upload image");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Delete this image from the media library?")) return;

    setDeletingName(name);
    try {
      await deleteMediaImage(name);
      setItems((current) => current.filter((item) => item.name !== name));
      toast.success("Image deleted");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to delete image");
    } finally {
      setDeletingName(null);
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Image URL copied");
    } catch (error) {
      console.error(error);
      toast.error("Failed to copy image URL");
    }
  };

  return (
    <div className="space-y-6">
      <SEO noindex />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Media Library</h1>
          <p className="mt-1 text-sm text-ink-variant">
            Upload once and reuse the same image in portfolio, services, and blog posts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={fetchItems} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <label className="inline-flex cursor-pointer items-center rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-container">
            {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            {uploading ? "Uploading..." : "Upload Image"}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </label>
        </div>
      </div>

      <Card className="border-hairline-variant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-ink">
            <Images className="h-5 w-5" />
            Uploaded Images
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="overflow-hidden rounded-xl border border-hairline-variant">
                  <div className="h-48 animate-pulse bg-periwinkle" />
                  <div className="space-y-2 p-4">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-periwinkle" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-periwinkle" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-hairline bg-periwinkle p-12 text-center">
              <p className="text-sm text-ink-variant">No uploaded images yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => {
                const isDeleting = deletingName === item.name;
                return (
                  <div key={item.name} className="overflow-hidden glass-panel rounded-2xl">
                    <img src={item.url} alt={item.name} className="h-48 w-full object-cover" />
                    <div className="space-y-3 p-4">
                      <div>
                        <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                        <p className="text-xs text-ink-variant">{formatFileSize(item.size)}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" className="flex-1" onClick={() => handleCopy(item.url)}>
                          Copy URL
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="text-express hover:bg-express/10 hover:text-express-deep"
                          disabled={isDeleting}
                          onClick={() => handleDelete(item.name)}
                        >
                          {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MediaLibrary;
