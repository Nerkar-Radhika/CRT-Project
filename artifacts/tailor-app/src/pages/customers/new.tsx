import { useState } from "react";
import { useCreateCustomer, useLookupCustomer, getListCustomersQueryKey, getLookupCustomerQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NewCustomer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({ name: "", whatsappNumber: "", email: "", notes: "" });
  const [lookup, setLookup] = useState("");
  const [lookupEnabled, setLookupEnabled] = useState(false);

  const { data: found, isLoading: lookupLoading } = useLookupCustomer(
    { whatsapp: lookup },
    { query: { enabled: lookupEnabled && lookup.length > 5, queryKey: getLookupCustomerQueryKey({ whatsapp: lookup }) } }
  );

  const createMutation = useCreateCustomer({
    mutation: {
      onSuccess: (customer) => {
        queryClient.invalidateQueries({ queryKey: getListCustomersQueryKey() });
        toast({ title: "Customer created!" });
        setLocation(`/customers/${customer.id}`);
      },
      onError: () => {
        toast({ title: "Failed to create customer", variant: "destructive" });
      },
    },
  });

  const handleLookup = () => {
    if (lookup.length > 5) setLookupEnabled(true);
  };

  const handleFillFromFound = () => {
    if (found) {
      setForm({ name: found.name, whatsappNumber: found.whatsappNumber, email: found.email || "", notes: found.notes || "" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { name: form.name, whatsappNumber: form.whatsappNumber, email: form.email || undefined, notes: form.notes || undefined } });
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }));

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/customers">
          <button className="p-2 rounded-lg hover:bg-[#6D1A2A]/10 text-[#6D1A2A] transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Add Customer</h1>
      </div>

      <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Search className="w-3.5 h-3.5" /> Returning Customer Lookup
        </h2>
        <div className="flex gap-2">
          <input
            type="tel"
            value={lookup}
            onChange={(e) => { setLookup(e.target.value); setLookupEnabled(false); }}
            placeholder="Enter WhatsApp number..."
            className="flex-1 px-3 py-2 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
          />
          <button
            type="button"
            onClick={handleLookup}
            disabled={lookup.length < 6}
            className="px-4 py-2 bg-[#C9922A] text-white text-sm rounded-lg hover:bg-[#b07f24] transition disabled:opacity-40"
          >
            {lookupLoading ? "..." : "Lookup"}
          </button>
        </div>
        {lookupEnabled && found && (
          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-green-800">Returning Customer Found!</p>
              <p className="text-xs text-green-600">{found.name} — {found.measurements?.length ?? 0} saved measurements</p>
            </div>
            <button onClick={handleFillFromFound} className="text-xs text-green-700 underline ml-4">Fill form</button>
          </div>
        )}
        {lookupEnabled && !found && !lookupLoading && (
          <p className="text-xs text-gray-400 mt-2">No customer found. Fill the form to create a new one.</p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-4">Customer Details</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={set("name")}
                className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                placeholder="Customer name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">WhatsApp Number *</label>
              <input
                type="tel"
                required
                value={form.whatsappNumber}
                onChange={set("whatsappNumber")}
                className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Notes</label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] resize-none"
              placeholder="Any special preferences or notes..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Link href="/customers">
              <button type="button" className="flex-1 py-2.5 text-sm border border-[#6D1A2A]/20 rounded-lg text-[#6D1A2A] hover:bg-[#6D1A2A]/05 transition">
                Cancel
              </button>
            </Link>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 py-2.5 text-sm bg-[#6D1A2A] text-white rounded-lg hover:bg-[#5a1522] transition disabled:opacity-60 font-medium"
            >
              {createMutation.isPending ? "Creating..." : "Create Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
