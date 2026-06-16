import { useState } from "react";
import { useListOrders, useDeleteOrder, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Scissors, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUSES = ["All", "Pending", "InProgress", "Ready", "Delivered"] as const;
const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  InProgress: "bg-blue-100 text-blue-800",
  Ready: "bg-green-100 text-green-800",
  Delivered: "bg-gray-100 text-gray-700",
};

export default function Orders() {
  const [activeStatus, setActiveStatus] = useState<string>("All");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const params = activeStatus !== "All" ? { status: activeStatus as any } : undefined;
  const { data: orders, isLoading } = useListOrders(params, {
    query: { queryKey: getListOrdersQueryKey(params) },
  });

  const deleteMutation = useDeleteOrder({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "Order deleted" });
      },
    },
  });

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Delete Order #${id}?`)) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">{orders?.length ?? 0} orders</p>
        </div>
        <Link href="/orders/new">
          <button className="px-4 py-2 bg-[#6D1A2A] text-white text-sm font-medium rounded-lg hover:bg-[#5a1522] transition flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Order
          </button>
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setActiveStatus(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              activeStatus === s
                ? "bg-[#6D1A2A] text-white"
                : "bg-white border border-[#6D1A2A]/15 text-[#6D1A2A] hover:border-[#6D1A2A]/30"
            }`}
          >
            {s === "InProgress" ? "In Progress" : s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 h-48 animate-pulse" />
      ) : orders && orders.length > 0 ? (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FDF6EE] border-b border-[#6D1A2A]/08">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">#</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Customer</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Design</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Total</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Advance</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Balance</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Delivery</th>
                  <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#6D1A2A]/06">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#FDF6EE]/60 cursor-pointer transition group"
                    onClick={() => window.location.href = `/orders/${order.id}`}
                  >
                    <td className="px-5 py-3.5 text-[#6D1A2A]/50 font-mono text-xs">#{order.id}</td>
                    <td className="px-4 py-3.5 font-medium text-[#3d0e17]">{order.customerName}</td>
                    <td className="px-4 py-3.5 text-gray-500">{order.designName || "—"}</td>
                    <td className="px-4 py-3.5 font-medium text-[#3d0e17]">₹{order.totalBill.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5 text-green-600">₹{order.advancePaid.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5 font-medium text-rose-600">₹{order.balanceDue.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5 text-gray-500">{order.deliveryDate || "—"}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}>
                        {order.status === "InProgress" ? "In Progress" : order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={(e) => handleDelete(order.id, e)}
                        className="opacity-0 group-hover:opacity-100 transition p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-20 text-center">
          <Scissors className="w-10 h-10 text-[#6D1A2A]/20 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">
            {activeStatus !== "All" ? `No ${activeStatus} orders` : "No orders yet"}
          </p>
          {activeStatus === "All" && (
            <Link href="/orders/new">
              <button className="mt-4 px-4 py-2 bg-[#6D1A2A] text-white text-sm rounded-lg hover:bg-[#5a1522] transition">
                Create First Order
              </button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
