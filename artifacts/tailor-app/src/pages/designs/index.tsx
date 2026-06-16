import { useState } from "react";
import { useListDesigns, useCreateDesign, useUpdateDesign, useDeleteDesign, getListDesignsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Image as ImageIcon, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

interface DesignFormData {
  name: string;
  description: string;
  imageUrl: string;
  patternStyle: string;
  fabricType: string;
  priceEstimate: string;
}

const EMPTY_FORM: DesignFormData = { name: "", description: "", imageUrl: "", patternStyle: "", fabricType: "", priceEstimate: "" };

export default function Designs() {
  const { token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<DesignFormData>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  const { data: designs, isLoading } = useListDesigns({ query: { queryKey: getListDesignsQueryKey() } });

  const createMutation = useCreateDesign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDesignsQueryKey() });
        toast({ title: "Design added!" });
        setShowForm(false);
        setForm(EMPTY_FORM);
      },
    },
  });

  const updateMutation = useUpdateDesign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDesignsQueryKey() });
        toast({ title: "Design updated" });
        setShowForm(false);
        setEditId(null);
        setForm(EMPTY_FORM);
      },
    },
  });

  const deleteMutation = useDeleteDesign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDesignsQueryKey() });
        toast({ title: "Design deleted" });
      },
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads/image", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const { url } = await res.json();
      setForm((p) => ({ ...p, imageUrl: url }));
    } catch {
      toast({ title: "Image upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      description: form.description || undefined,
      imageUrl: form.imageUrl || undefined,
      patternStyle: form.patternStyle || undefined,
      fabricType: form.fabricType || undefined,
      priceEstimate: form.priceEstimate ? parseFloat(form.priceEstimate) : undefined,
    };
    if (editId) {
      updateMutation.mutate({ id: editId, data });
    } else {
      createMutation.mutate({ data });
    }
  };

  const startEdit = (d: any) => {
    setEditId(d.id);
    setForm({
      name: d.name,
      description: d.description || "",
      imageUrl: d.imageUrl || "",
      patternStyle: d.patternStyle || "",
      fabricType: d.fabricType || "",
      priceEstimate: d.priceEstimate != null ? String(d.priceEstimate) : "",
    });
    setShowForm(true);
  };

  const set = (key: keyof DesignFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }));

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Design Catalogue</h1>
          <p className="text-sm text-gray-500 mt-0.5">{designs?.length ?? 0} designs</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY_FORM); }}
          className="px-4 py-2 bg-[#6D1A2A] text-white text-sm font-medium rounded-lg hover:bg-[#5a1522] transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Design
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/15 shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-serif font-semibold text-[#6D1A2A]">{editId ? "Edit Design" : "New Design"}</h2>
            <button onClick={() => { setShowForm(false); setEditId(null); }} className="p-1.5 rounded-lg hover:bg-gray-100">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3d0e17] mb-1.5">Design Name *</label>
                <input type="text" required value={form.name} onChange={set("name")}
                  className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                  placeholder="e.g., Princess Cut Blouse" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d0e17] mb-1.5">Pattern Style</label>
                <input type="text" value={form.patternStyle} onChange={set("patternStyle")}
                  className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                  placeholder="e.g., Princess Cut" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d0e17] mb-1.5">Fabric Type</label>
                <input type="text" value={form.fabricType} onChange={set("fabricType")}
                  className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                  placeholder="e.g., Silk, Cotton" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3d0e17] mb-1.5">Price Estimate (₹)</label>
                <input type="number" min="0" value={form.priceEstimate} onChange={set("priceEstimate")}
                  className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                  placeholder="0" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3d0e17] mb-1.5">Description</label>
              <textarea value={form.description} onChange={set("description")} rows={2}
                className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] resize-none"
                placeholder="Design description..." />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3d0e17] mb-1.5">Design Image</label>
              <div className="flex gap-2 items-start">
                <div className="flex-1 space-y-2">
                  <input type="url" value={form.imageUrl} onChange={set("imageUrl")}
                    className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                    placeholder="https://... (paste image URL) or upload below" />
                  <label className="cursor-pointer inline-flex items-center gap-2 text-xs text-[#6D1A2A] border border-[#6D1A2A]/20 rounded-lg px-3 py-1.5 hover:bg-[#FDF6EE] transition">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  </label>
                </div>
                {form.imageUrl && (
                  <img src={form.imageUrl} alt="preview" className="w-16 h-16 object-cover rounded-lg border border-[#6D1A2A]/10" />
                )}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }}
                className="flex-1 py-2 text-sm border border-[#6D1A2A]/20 rounded-lg text-[#6D1A2A] hover:bg-[#6D1A2A]/05 transition">
                Cancel
              </button>
              <button type="submit" disabled={isPending}
                className="flex-1 py-2 text-sm bg-[#6D1A2A] text-white rounded-lg hover:bg-[#5a1522] transition disabled:opacity-60 font-medium">
                {isPending ? "Saving..." : editId ? "Update Design" : "Add Design"}
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#6D1A2A]/10 aspect-square animate-pulse" />
          ))}
        </div>
      ) : designs && designs.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {designs.map((design) => (
            <div key={design.id} className="group relative bg-white rounded-xl border border-[#6D1A2A]/10 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer">
              <div className="aspect-square bg-[#FDF6EE] flex items-center justify-center overflow-hidden">
                {design.imageUrl ? (
                  <img src={design.imageUrl} alt={design.name} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-12 h-12 text-[#6D1A2A]/20" />
                )}
              </div>
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                <button
                  onClick={() => startEdit(design)}
                  className="p-2.5 bg-white rounded-full text-[#6D1A2A] hover:bg-[#FDF6EE] transition shadow"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { if (confirm(`Delete "${design.name}"?`)) deleteMutation.mutate({ id: design.id }); }}
                  className="p-2.5 bg-white rounded-full text-red-500 hover:bg-red-50 transition shadow"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-[#3d0e17] truncate">{design.name}</p>
                <p className="text-xs text-gray-400 truncate">{design.patternStyle || "—"}</p>
                {design.priceEstimate != null && (
                  <p className="text-xs font-medium text-[#C9922A] mt-1">₹{Number(design.priceEstimate).toLocaleString("en-IN")}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-20 text-center">
          <ImageIcon className="w-10 h-10 text-[#6D1A2A]/20 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No designs yet. Add your first design to the catalogue.</p>
          <button onClick={() => setShowForm(true)} className="mt-4 px-4 py-2 bg-[#6D1A2A] text-white text-sm rounded-lg hover:bg-[#5a1522] transition">
            Add First Design
          </button>
        </div>
      )}
    </div>
  );
}
