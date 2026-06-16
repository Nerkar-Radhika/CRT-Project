import { useGetDashboardSummary, useGetMonthlyRevenue, useGetRecentOrders } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Scissors, Users, Image as ImageIcon, Clock, IndianRupee, TrendingUp, CheckCircle, Package } from "lucide-react";
import { Link } from "wouter";

function StatCard({ label, value, icon: Icon, sub, color }: { label: string; value: string | number; icon: any; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 flex items-start gap-4 shadow-sm">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-[#6D1A2A] mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  InProgress: "bg-blue-100 text-blue-800",
  Ready: "bg-green-100 text-green-800",
  Delivered: "bg-gray-100 text-gray-700",
};

function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: monthly, isLoading: monthlyLoading } = useGetMonthlyRevenue();
  const { data: recentOrders, isLoading: ordersLoading } = useGetRecentOrders();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Overview of your boutique</p>
        </div>
        <Link href="/orders/new">
          <button className="px-4 py-2 bg-[#6D1A2A] text-white text-sm font-medium rounded-lg hover:bg-[#5a1522] transition flex items-center gap-2">
            <Scissors className="w-4 h-4" />
            New Order
          </button>
        </Link>
      </div>

      {summaryLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 h-24 animate-pulse" />
          ))}
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Orders" value={summary.totalOrders} icon={Scissors} color="bg-[#6D1A2A]" />
            <StatCard label="Pending" value={summary.pendingOrders} icon={Clock} color="bg-amber-500" />
            <StatCard label="In Progress" value={summary.inProgressOrders} icon={Package} color="bg-blue-500" />
            <StatCard label="Ready" value={summary.readyOrders} icon={CheckCircle} color="bg-green-600" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Revenue" value={formatCurrency(summary.totalRevenue)} icon={IndianRupee} color="bg-[#C9922A]" />
            <StatCard label="Collected" value={formatCurrency(summary.collectedRevenue ?? 0)} icon={TrendingUp} color="bg-emerald-600" />
            <StatCard label="Pending Balance" value={formatCurrency(summary.pendingRevenue ?? 0)} icon={IndianRupee} color="bg-rose-500" />
            <StatCard label="Customers" value={summary.totalCustomers} icon={Users} color="bg-purple-600" sub={`${summary.totalDesigns} designs`} />
          </div>
        </>
      ) : null}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#6D1A2A]/10 p-6 shadow-sm">
          <h2 className="text-base font-serif font-semibold text-[#6D1A2A] mb-4">Monthly Revenue</h2>
          {monthlyLoading ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
          ) : monthly && monthly.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthly} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0e8e0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6D1A2A" }} />
                <YAxis tick={{ fontSize: 11, fill: "#6D1A2A" }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Revenue"]}
                  contentStyle={{ borderRadius: 8, border: "1px solid #6D1A2A20", fontSize: 12 }}
                />
                <Bar dataKey="revenue" fill="#6D1A2A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No revenue data yet</div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-6 shadow-sm">
          <h2 className="text-base font-serif font-semibold text-[#6D1A2A] mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Link href="/orders/new">
              <button className="w-full text-left px-4 py-3 rounded-lg bg-[#FDF6EE] border border-[#6D1A2A]/10 hover:border-[#6D1A2A]/30 transition text-sm font-medium text-[#6D1A2A] flex items-center gap-3">
                <Scissors className="w-4 h-4 text-[#C9922A]" />
                New Order
              </button>
            </Link>
            <Link href="/customers/new">
              <button className="w-full text-left px-4 py-3 rounded-lg bg-[#FDF6EE] border border-[#6D1A2A]/10 hover:border-[#6D1A2A]/30 transition text-sm font-medium text-[#6D1A2A] flex items-center gap-3">
                <Users className="w-4 h-4 text-[#C9922A]" />
                Add Customer
              </button>
            </Link>
            <Link href="/designs">
              <button className="w-full text-left px-4 py-3 rounded-lg bg-[#FDF6EE] border border-[#6D1A2A]/10 hover:border-[#6D1A2A]/30 transition text-sm font-medium text-[#6D1A2A] flex items-center gap-3">
                <ImageIcon className="w-4 h-4 text-[#C9922A]" />
                View Designs
              </button>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#6D1A2A]/10 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#6D1A2A]/08">
          <h2 className="text-base font-serif font-semibold text-[#6D1A2A]">Recent Orders</h2>
          <Link href="/orders">
            <span className="text-xs text-[#C9922A] hover:underline cursor-pointer">View all</span>
          </Link>
        </div>
        {ordersLoading ? (
          <div className="p-6 text-center text-gray-400 text-sm">Loading...</div>
        ) : recentOrders && recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FDF6EE]">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Customer</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Design</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Total</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Balance</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6D1A2A]/60 uppercase tracking-wider">Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#6D1A2A]/06">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FDF6EE]/60 transition cursor-pointer" onClick={() => window.location.href = `/orders/${order.id}`}>
                    <td className="px-6 py-3.5 text-[#6D1A2A]/50 font-mono text-xs">#{order.id}</td>
                    <td className="px-4 py-3.5 font-medium text-[#3d0e17]">{order.customerName}</td>
                    <td className="px-4 py-3.5 text-gray-500">{order.designName || "—"}</td>
                    <td className="px-4 py-3.5 text-[#3d0e17]">₹{order.totalBill.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5 text-rose-600">₹{order.balanceDue.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-700"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-500">{order.deliveryDate || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400 text-sm">No orders yet. Create your first order!</div>
        )}
      </div>
    </div>
  );
}
