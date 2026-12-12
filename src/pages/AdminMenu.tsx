import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatNaira } from "@/lib/utils";
import type { MenuItem } from "@/types";

interface MenuFormState {
  id?: string;
  name: string;
  description: string;
  price: string;
  prep_time_minutes: string;
  category_id: string;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  tags: string;
}

const EMPTY_FORM: MenuFormState = {
  name: "",
  description: "",
  price: "2500",
  prep_time_minutes: "20",
  category_id: "11111111-1111-1111-1111-111111111111",
  image_url:
    "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400",
  is_available: true,
  is_featured: false,
  tags: "",
};

export default function AdminMenu() {
  const { user, isAdmin, loading } = useAuth();
  const {
    categories,
    menuItems,
    saveMenuItem,
    deleteMenuItem,
    uploadMenuImage,
  } = useData();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<MenuFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/", { replace: true });
    }
  }, [loading, user, isAdmin, navigate]);

  if (loading || !user || !isAdmin) return null;

  const openAdd = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ?? EMPTY_FORM.category_id,
    });
    setModalOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setForm({
      id: item.id,
      name: item.name,
      description: item.description,
      price: String(item.price),
      prep_time_minutes: String(item.prep_time_minutes),
      category_id: item.category_id ?? categories[0]?.id ?? "",
      image_url: item.image_url,
      is_available: item.is_available,
      is_featured: item.is_featured,
      tags: item.tags.join(", "),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMenuImage(file);
      setForm((f) => ({ ...f, image_url: url }));
      toast.success("Image uploaded!");
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await saveMenuItem({
        id: form.id,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price) || 0,
        prep_time_minutes: Number(form.prep_time_minutes) || 20,
        category_id: form.category_id || null,
        image_url: form.image_url.trim(),
        is_available: form.is_available,
        is_featured: form.is_featured,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toast.success(form.id ? "Dish updated!" : "Dish added to menu!");
      setModalOpen(false);
    } catch {
      toast.error("Could not save menu item");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="container h-16 md:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/admin" aria-label="Back to Admin">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <h1 className="font-display font-bold text-lg md:text-2xl">
                Menu Management
              </h1>
              <p className="text-xs text-muted-foreground">
                {menuItems.length} items
              </p>
            </div>
          </div>

          <Button onClick={openAdd} className="shadow-glow">
            <Plus className="w-4 h-4" />
            Add Item
          </Button>
        </div>
      </header>

      <main className="container py-8 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {menuItems.map((item) => {
            const cat = categories.find((c) => c.id === item.category_id);
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-border bg-card overflow-hidden shadow-soft flex flex-col"
              >
                <div className="relative h-44 w-full shrink-0 overflow-hidden bg-muted">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    {item.is_featured && (
                      <Badge className="gap-1">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </Badge>
                    )}
                    {!item.is_available && (
                      <Badge variant="destructive">Unavailable</Badge>
                    )}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display font-bold text-sm">
                        {item.name}
                      </h2>
                      <p className="text-[11px] text-muted-foreground">
                        {cat?.name ?? "Uncategorized"}
                      </p>
                    </div>
                    <span className="font-display font-bold text-primary text-sm">
                      {formatNaira(item.price)}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-border/60">
                    <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {item.prep_time_minutes} min
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={async () => {
                          await deleteMenuItem(item.id);
                          toast.success(`Deleted ${item.name}`);
                        }}
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Menu Item" : "Add Menu Item"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="dish-name">Name</Label>
              <Input
                id="dish-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dish-desc">Description</Label>
              <Textarea
                id="dish-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="dish-price">Price (₦)</Label>
                <Input
                  id="dish-price"
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dish-prep">Prep Time (mins)</Label>
                <Input
                  id="dish-prep"
                  type="number"
                  min={1}
                  value={form.prep_time_minutes}
                  onChange={(e) =>
                    setForm({ ...form, prep_time_minutes: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dish-category">Category</Label>
              <select
                id="dish-category"
                value={form.category_id}
                onChange={(e) =>
                  setForm({ ...form, category_id: e.target.value })
                }
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dish-image">Image URL or Upload</Label>
              <div className="flex gap-2">
                <Input
                  id="dish-image"
                  value={form.image_url}
                  onChange={(e) =>
                    setForm({ ...form, image_url: e.target.value })
                  }
                  placeholder="https://..."
                />
                <label className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary px-3 text-xs font-semibold cursor-pointer hover:bg-secondary/80 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dish-tags">Tags (comma-separated)</Label>
              <Input
                id="dish-tags"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="spicy, popular, grilled"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2.5 text-xs font-semibold">
                <Switch
                  checked={form.is_available}
                  onCheckedChange={(v) => setForm({ ...form, is_available: v })}
                />
                Available
              </label>
              <label className="flex items-center gap-2.5 text-xs font-semibold">
                <Switch
                  checked={form.is_featured}
                  onCheckedChange={(v) => setForm({ ...form, is_featured: v })}
                />
                Featured
              </label>
            </div>

            <Button type="submit" className="w-full h-11 shadow-glow" disabled={saving}>
              {saving
                ? "Saving..."
                : form.id
                ? "Save Changes"
                : "Create Menu Item"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
