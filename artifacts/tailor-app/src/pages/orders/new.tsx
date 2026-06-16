import { useState, useEffect } from "react";
import {
  useCreateOrder, useListCustomers, useListDesigns, useLookupCustomer,
  getListOrdersQueryKey, getLookupCustomerQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NewOrder() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const searchParams = new URLSearchParams(search);
  const preCustomerId = searchParams.get("customerId");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [customerId, setCustomerId] = useState(preCustomerId ? parseInt(preCustomerId) : 0);
  const [designId, setDesignId] = useState(0);
  const [measurementId, setMeasurementId] = useState(0);
  const [totalBill, setTotalBill] = useState("");
  const [advancePaid, setAdvancePaid] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [notes, setNotes] = useState("");
  const [whatsappLookup, setWhatsappLookup] = useState("");
  const [lookupEnabled, setLookupEnabled] = useState(false);

  const { data: customers } = useListCustomers();
  const { data: designs } = useListDesigns();

  const { data: foundCustomer } = useLookupCustomer(
    { whatsapp: whatsappLookup },
    { query: { enabled: lookupEnabled && whatsappLookup.length > 5, queryKey: getLookupCustomerQueryKey({ whatsapp: whatsappLookup }) } }
  );

  useEffect(() => {
    if (foundCustomer) setCustomerId(foundCustomer.id);
  }, [foundCustomer]);

  const selectedCustomer = customers?.find((c) => c.id === customerId);
  const customerMeasurements = (foundCustomer?.id === customerId ? foundCustomer?.measurements : null) || [];

  const totalBillNum = parseFloat(totalBill) || 0;
  const advancePaidNum = parseFloat(advancePaid) || 0;
  const balanceDue = totalBillNum - advancePaidNum;

  const createMutation = useCreateOrder({
    mutation: {
      onSuccess: (order) => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "Order created! WhatsApp notification sent if configured." });
        setLocation(`/orders/${order.id}`);
      },
      onError: () => {
        toast({ title: "Failed to create order", variant: "destructive" });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      toast({ title: "Please select a customer", variant: "destructive" });
      return;
    }
    if (totalBillNum <= 0) {
      toast({ title: "Total bill must be greater than 0", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      data: {
        customerId,
        designId: designId || undefined,
        measurementId: measurementId || undefined,
        totalBill: totalBillNum,
        advancePaid: advancePaidNum,
        deliveryDate: deliveryDate || undefined,
        notes: notes || undefined,
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/orders">
          <button className="p-2 rounded-lg hover:bg-[#6D1A2A]/10 text-[#6D1A2A] transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">New Order</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider">Customer</h2>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                value={whatsappLookup}
                onChange={(e) => { setWhatsappLookup(e.target.value); setLookupEnabled(false); }}
                placeholder="Lookup by WhatsApp..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
              />
            </div>
            <button
              type="button"
              onClick={() => setLookupEnabled(true)}
              disabled={whatsappLookup.length < 6}
              className="px-3 py-2 text-sm bg-[#C9922A] text-white rounded-lg hover:bg-[#b07f24] transition disabled:opacity-40"
            >
              Lookup
            </button>
          </div>

          {foundCustomer && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
              <p className="text-green-800 font-medium">Returning Customer Found: {foundCustomer.name}</p>
              <p className="text-green-600 text-xs mt-0.5">{foundCustomer.measurements?.length ?? 0} saved measurements</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Select Customer *</label>
            <select
              required
              value={customerId || ""}
              onChange={(e) => setCustomerId(parseInt(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] bg-white"
            >
              <option value="">-- Select Customer --</option>
              {customers?.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.whatsappNumber})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider">Design & Measurements</h2>
          <div>
            <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Design (optional)</label>
            <select
              value={designId || ""}
              onChange={(e) => setDesignId(parseInt(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] bg-white"
            >
              <option value="">-- No design selected --</option>
              {designs?.map((d) => (
                <option key={d.id} value={d.id}>{d.name}{d.patternStyle ? ` (${d.patternStyle})` : ""}</option>
              ))}
            </select>
          </div>
          {customerMeasurements.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Use Saved Measurements</label>
              <select
                value={measurementId || ""}
                onChange={(e) => setMeasurementId(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] bg-white"
              >
                <option value="">-- New measurements (add later) --</option>
                {customerMeasurements.map((m: any) => (
                  <option key={m.id} value={m.id}>{m.patternStyle} — {new Date(m.createdAt).toLocaleDateString("en-IN")}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider">Billing</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Total Bill (₹) *</label>
              <input
                type="number"
                required
                min="1"
                value={totalBill}
                onChange={(e) => setTotalBill(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Advance Paid (₹)</label>
              <input
                type="number"
                min="0"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
                placeholder="0"
              />
            </div>
          </div>
          {totalBillNum > 0 && (
            <div className="p-3 bg-[#FDF6EE] rounded-lg border border-[#6D1A2A]/10 flex items-center justify-between">
              <span className="text-sm text-[#6D1A2A]/70">Balance Due (auto-calculated)</span>
              <span className="text-lg font-bold text-rose-600">₹{balanceDue.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Delivery Date</label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-[#6D1A2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] resize-none"
              placeholder="Special instructions, fabric details..."
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Link href="/orders">
            <button type="button" className="flex-1 py-3 text-sm border border-[#6D1A2A]/20 rounded-lg text-[#6D1A2A] hover:bg-[#6D1A2A]/05 transition">
              Cancel
            </button>
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="flex-1 py-3 text-sm bg-[#6D1A2A] text-white rounded-lg hover:bg-[#5a1522] transition disabled:opacity-60 font-medium"
          >
            {createMutation.isPending ? "Creating..." : "Create Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
