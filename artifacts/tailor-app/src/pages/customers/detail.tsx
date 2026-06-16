import { useGetCustomer, useListOrders, useDeleteCustomer, getListCustomersQueryKey, getGetCustomerQueryKey, getListOrdersQueryKey, useCreateMeasurement, getListMeasurementsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Plus, Scissors, Ruler } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import MeasurementForm from "@/components/measurement-form";

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  InProgress: "bg-blue-100 text-blue-800",
  Ready: "bg-green-100 text-green-800",
  Delivered: "bg-gray-100 text-gray-700",
};

export default function CustomerDetail({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [showMeasurementForm, setShowMeasurementForm] = useState(false);

  const { data: customer, isLoading } = useGetCustomer(id, {
    query: { enabled: !!id, queryKey: getGetCustomerQueryKey(id) },
  });

  const { data: orders } = useListOrders({ customerId: id }, {
    query: { enabled: !!id, queryKey: getListOrdersQueryKey({ customerId: id }) },
  });

  const deleteMutation = useDeleteCustomer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCustomersQueryKey() });
        toast({ title: "Customer deleted" });
        setLocation("/customers");
      },
    },
  });

  const createMeasurement = useCreateMeasurement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCustomerQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListMeasurementsQueryKey(id) });
        setShowMeasurementForm(false);
        toast({ title: "Measurements saved" });
      },
    },
  });

  if (isLoading) {
    return <div className="p-8 text-center text-gray-400">Loading...</div>;
  }
  if (!customer) {
    return <div className="p-8 text-center text-gray-500">Customer not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/customers">
          <button className="p-2 rounded-lg hover:bg-[#6D1A2A]/10 text-[#6D1A2A] transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">{customer.name}</h1>
            {customer.isReturning && (
              <span className="text-sm bg-[#C9922A]/15 text-[#C9922A] px-3 py-1 rounded-full font-medium border border-[#C9922A]/20">
                Returning Customer ✓
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{customer.whatsappNumber}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/orders/new?customerId=${id}`}>
            <button className="px-4 py-2 bg-[#6D1A2A] text-white text-sm font-medium rounded-lg hover:bg-[#5a1522] transition flex items-center gap-2">
              <Scissors className="w-4 h-4" />
              New Order
            </button>
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-3">Details</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">WhatsApp</span>
                <span className="font-medium text-[#3d0e17]">{customer.whatsappNumber}</span>
              </div>
              {customer.email && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium text-[#3d0e17]">{customer.email}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Customer since</span>
                <span className="text-[#3d0e17]">{new Date(customer.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total orders</span>
                <span className="font-semibold text-[#6D1A2A]">{orders?.length ?? 0}</span>
              </div>
            </div>
            {customer.notes && (
              <div className="mt-4 pt-4 border-t border-[#6D1A2A]/08">
                <p className="text-xs text-gray-500 mb-1">Notes</p>
                <p className="text-sm text-gray-600">{customer.notes}</p>
              </div>
            )}
          </div>

          <button
            onClick={() => deleteMutation.mutate({ id })}
            className="w-full py-2 text-sm text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition"
          >
            Delete Customer
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-[#6D1A2A]/10 shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#6D1A2A]/08">
              <h2 className="text-base font-serif font-semibold text-[#6D1A2A] flex items-center gap-2">
                <Ruler className="w-4 h-4 text-[#C9922A]" /> Measurements
              </h2>
              <button
                onClick={() => setShowMeasurementForm(!showMeasurementForm)}
                className="text-xs text-[#C9922A] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>

            {showMeasurementForm && (
              <div className="p-5 border-b border-[#6D1A2A]/08 bg-[#FDF6EE]/50">
                <MeasurementForm
                  onSubmit={(data) => createMeasurement.mutate({ id, data })}
                  isPending={createMeasurement.isPending}
                  onCancel={() => setShowMeasurementForm(false)}
                />
              </div>
            )}

            {customer.measurements && customer.measurements.length > 0 ? (
              <div className="divide-y divide-[#6D1A2A]/06">
                {customer.measurements.map((m) => (
                  <div key={m.id} className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-[#6D1A2A]">{m.patternStyle.replace(/([A-Z])/g, " $1").trim()}</span>
                      <span className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleDateString("en-IN")}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {[
                        ["Bust", m.bust], ["Waist", m.waist], ["Hip", m.hip], ["Shoulder", m.shoulder],
                        ["Sleeve", m.sleeveLength], ["Armhole", m.armhole], ["Apex Pt.", m.apexPoint], ["Apex-Apex", m.apexToApex],
                        ["F.Neck", m.frontNeckDepth], ["B.Neck", m.backNeckDepth], ["F.Length", m.frontLength], ["B.Length", m.backLength],
                      ].filter(([, v]) => v != null).map(([label, val]) => (
                        <div key={label as string} className="bg-[#FDF6EE] rounded px-2.5 py-1.5">
                          <p className="text-gray-400">{label as string}</p>
                          <p className="font-medium text-[#3d0e17]">{val}"</p>
                        </div>
                      ))}
                    </div>
                    {m.notes && <p className="text-xs text-gray-400 mt-2 italic">{m.notes}</p>}
                  </div>
                ))}
              </div>
            ) : !showMeasurementForm ? (
              <div className="p-8 text-center text-gray-400 text-sm">No measurements recorded yet</div>
            ) : null}
          </div>

          <div className="bg-white rounded-xl border border-[#6D1A2A]/10 shadow-sm">
            <div className="px-5 py-4 border-b border-[#6D1A2A]/08">
              <h2 className="text-base font-serif font-semibold text-[#6D1A2A]">Order History</h2>
            </div>
            {orders && orders.length > 0 ? (
              <div className="divide-y divide-[#6D1A2A]/06">
                {orders.map((order) => (
                  <Link key={order.id} href={`/orders/${order.id}`}>
                    <div className="flex items-center justify-between px-5 py-4 hover:bg-[#FDF6EE]/60 cursor-pointer transition">
                      <div>
                        <p className="text-sm font-medium text-[#3d0e17]">{order.designName || `Order #${order.id}`}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString("en-IN")} • Delivery: {order.deliveryDate || "TBD"}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                        <p className="text-xs text-rose-500 mt-1">Balance: ₹{order.balanceDue.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-400 text-sm">No orders yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
