import { useState } from "react";
import { useListCustomers, useDeleteCustomer, getListCustomersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Users, Plus, Search, Trash2, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Customers() {
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customers, isLoading } = useListCustomers(
    search ? { search } : undefined,
    { query: { queryKey: getListCustomersQueryKey(search ? { search } : undefined) } }
  );

  const deleteMutation = useDeleteCustomer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCustomersQueryKey() });
        toast({ title: "Customer deleted" });
      },
    },
  });

  const handleDelete = (id: number, name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Delete customer "${name}"? This will remove all their data.`)) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Customers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{customers?.length ?? 0} total customers</p>
        </div>
        <Link href="/customers/new">
          <button className="px-4 py-2 bg-[#6D1A2A] text-white text-sm font-medium rounded-lg hover:bg-[#5a1522] transition flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Customer
          </button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or WhatsApp number..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#6D1A2A]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] text-[#3d0e17] text-sm transition"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 h-20 animate-pulse" />
          ))}
        </div>
      ) : customers && customers.length > 0 ? (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 shadow-sm overflow-hidden">
          <div className="divide-y divide-[#6D1A2A]/08">
            {customers.map((customer) => (
              <Link key={customer.id} href={`/customers/${customer.id}`}>
                <div className="flex items-center justify-between px-6 py-4 hover:bg-[#FDF6EE]/60 transition cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#6D1A2A]/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-[#6D1A2A] font-semibold text-sm">{customer.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#3d0e17]">{customer.name}</span>
                        {customer.isReturning && (
                          <span className="text-xs bg-[#C9922A]/15 text-[#C9922A] px-2 py-0.5 rounded-full font-medium border border-[#C9922A]/20">
                            Returning Customer ✓
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{customer.whatsappNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{(customer as any).orderCount ?? 0} orders</span>
                    <button
                      onClick={(e) => handleDelete(customer.id, customer.name, e)}
                      className="opacity-0 group-hover:opacity-100 transition p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#6D1A2A]/40 transition" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-16 text-center">
          <Users className="w-10 h-10 text-[#6D1A2A]/20 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">{search ? "No customers match your search" : "No customers yet"}</p>
          {!search && (
            <Link href="/customers/new">
              <button className="mt-4 px-4 py-2 bg-[#6D1A2A] text-white text-sm rounded-lg hover:bg-[#5a1522] transition">Add First Customer</button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
