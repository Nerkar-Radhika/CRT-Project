import { useState } from "react";
import { useGetOrder, useUpdateOrderStatus, useNotifyCustomer, getGetOrderQueryKey, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, MessageSquare, Image as ImageIcon, Ruler, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUSES = ["Pending", "InProgress", "Ready", "Delivered"] as const;
const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  InProgress: "bg-blue-100 text-blue-800 border-blue-200",
  Ready: "bg-green-100 text-green-800 border-green-200",
  Delivered: "bg-gray-100 text-gray-700 border-gray-200",
};

export default function OrderDetail({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusDropdown, setStatusDropdown] = useState(false);

  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) },
  });

  const updateStatus = useUpdateOrderStatus({
    mutation: {
      onSuccess: (updated) => {
        queryClient.invalidateQueries({ queryKey: getGetOrderQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        setStatusDropdown(false);
        toast({ title: `Status updated to ${updated.status}` });
      },
    },
  });

  const notify = useNotifyCustomer({
    mutation: {
      onSuccess: (result) => {
        toast({ title: result.success ? "WhatsApp notification sent!" : result.message });
      },
    },
  });

  if (isLoading) return <div className="p-8 text-center text-gray-400">Loading...</div>;
  if (!order) return <div className="p-8 text-center text-gray-500">Order not found</div>;

  const nextStatus = STATUSES[STATUSES.indexOf(order.status as any) + 1];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/orders">
          <button className="p-2 rounded-lg hover:bg-[#6D1A2A]/10 text-[#6D1A2A] transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Order #{order.id}</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[order.status]}`}>
              {order.status === "InProgress" ? "In Progress" : order.status}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            Created {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            {order.deliveryDate && ` · Delivery: ${order.deliveryDate}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => notify.mutate({ id })}
            disabled={notify.isPending}
            className="px-3 py-2 text-sm border border-[#6D1A2A]/20 rounded-lg text-[#6D1A2A] hover:bg-[#FDF6EE] transition flex items-center gap-2 disabled:opacity-50"
          >
            <MessageSquare className="w-4 h-4" />
            Notify
          </button>
          {nextStatus && (
            <button
              onClick={() => updateStatus.mutate({ id, data: { status: nextStatus } })}
              disabled={updateStatus.isPending}
              className="px-4 py-2 text-sm bg-[#6D1A2A] text-white rounded-lg hover:bg-[#5a1522] transition flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              Mark as {nextStatus === "InProgress" ? "In Progress" : nextStatus}
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-4">Customer</h2>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#6D1A2A]/10 flex items-center justify-center">
                <span className="text-[#6D1A2A] font-bold">{order.customerName.charAt(0)}</span>
              </div>
              <div>
                <Link href={`/customers/${order.customerId}`}>
                  <p className="font-semibold text-[#6D1A2A] hover:underline cursor-pointer">{order.customerName}</p>
                </Link>
                {order.customerWhatsapp && (
                  <p className="text-sm text-gray-500">{order.customerWhatsapp}</p>
                )}
              </div>
            </div>
          </div>

          {order.measurement && (
            <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Ruler className="w-3.5 h-3.5" /> Measurements
              </h2>
              <p className="text-sm font-medium text-[#6D1A2A] mb-3">
                {order.measurement.patternStyle.replace(/([A-Z])/g, " $1").trim()}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  ["Bust", order.measurement.bust],
                  ["Waist", order.measurement.waist],
                  ["Hip", order.measurement.hip],
                  ["Shoulder", order.measurement.shoulder],
                  ["Sleeve", order.measurement.sleeveLength],
                  ["Armhole", order.measurement.armhole],
                  ["Apex Pt.", order.measurement.apexPoint],
                  ["Apex-Apex", order.measurement.apexToApex],
                  ["F.Neck", order.measurement.frontNeckDepth],
                  ["B.Neck", order.measurement.backNeckDepth],
                  ["F.Length", order.measurement.frontLength],
                  ["B.Length", order.measurement.backLength],
                ].filter(([, v]) => v != null).map(([label, val]) => (
                  <div key={label as string} className="bg-[#FDF6EE] rounded px-2.5 py-2">
                    <p className="text-gray-400">{label as string}</p>
                    <p className="font-semibold text-[#3d0e17] mt-0.5">{val}"</p>
                  </div>
                ))}
              </div>
              {order.measurement.notes && <p className="text-xs text-gray-400 mt-2 italic">{order.measurement.notes}</p>}
            </div>
          )}

          {order.notes && (
            <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-2">Notes</h2>
              <p className="text-sm text-gray-600">{order.notes}</p>
            </div>
          )}

          <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-3">Update Status</h2>
            <div className="flex gap-2 flex-wrap">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => updateStatus.mutate({ id, data: { status: s } })}
                  disabled={updateStatus.isPending || order.status === s}
                  className={`px-4 py-2 text-sm rounded-lg border transition disabled:opacity-50 ${
                    order.status === s
                      ? "bg-[#6D1A2A] text-white border-[#6D1A2A]"
                      : "border-[#6D1A2A]/20 text-[#6D1A2A] hover:border-[#6D1A2A]/40 hover:bg-[#FDF6EE]"
                  }`}
                >
                  {s === "InProgress" ? "In Progress" : s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-4">Billing</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total Bill</span>
                <span className="font-semibold text-[#3d0e17]">₹{order.totalBill.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Advance Paid</span>
                <span className="font-semibold text-green-600">₹{order.advancePaid.toLocaleString("en-IN")}</span>
              </div>
              <div className="border-t border-[#6D1A2A]/10 pt-3 flex justify-between">
                <span className="font-semibold text-[#6D1A2A]">Balance Due</span>
                <span className="font-bold text-xl text-rose-600">₹{order.balanceDue.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {order.designName && (
            <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-3 flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5" /> Design
              </h2>
              {order.designImageUrl ? (
                <img src={order.designImageUrl} alt={order.designName} className="w-full aspect-square object-cover rounded-lg mb-2" />
              ) : (
                <div className="w-full aspect-square bg-[#FDF6EE] rounded-lg flex items-center justify-center mb-2">
                  <ImageIcon className="w-8 h-8 text-[#6D1A2A]/20" />
                </div>
              )}
              <p className="text-sm font-medium text-[#3d0e17]">{order.designName}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
