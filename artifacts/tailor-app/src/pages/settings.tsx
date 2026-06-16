import { useGetMe } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Settings as SettingsIcon, MessageSquare, Shield } from "lucide-react";

export default function Settings() {
  const { logout } = useAuth();
  const { data: me } = useGetMe();

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-serif font-bold text-[#6D1A2A]">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your boutique settings</p>
      </div>

      <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Shield className="w-3.5 h-3.5" /> Account
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Username</span>
            <span className="font-medium text-[#3d0e17]">{me?.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Shop Name</span>
            <span className="font-medium text-[#3d0e17]">{me?.shopName}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-4 flex items-center gap-2">
          <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Notifications
        </h2>
        <p className="text-sm text-gray-500 mb-3">
          WhatsApp notifications are sent automatically via Twilio when orders are placed and when they are marked as Ready.
        </p>
        <p className="text-xs text-gray-400">
          To enable: set environment variables <code className="bg-gray-100 px-1 rounded">TWILIO_ACCOUNT_SID</code>,{" "}
          <code className="bg-gray-100 px-1 rounded">TWILIO_AUTH_TOKEN</code>, and{" "}
          <code className="bg-gray-100 px-1 rounded">TWILIO_WHATSAPP_FROM</code> on the server.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#6D1A2A]/10 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-4 flex items-center gap-2">
          <SettingsIcon className="w-3.5 h-3.5" /> Session
        </h2>
        <button
          onClick={logout}
          className="px-4 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
