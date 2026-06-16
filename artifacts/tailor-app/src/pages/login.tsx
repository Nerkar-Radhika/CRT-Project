import { useState } from "react";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Scissors } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.owner);
        setLocation("/");
      },
      onError: () => {
        setError("Invalid username or password");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    loginMutation.mutate({ data: { username, password } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6D1A2A 0%, #8B2236 40%, #3d0e17 100%)" }}>
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 backdrop-blur mb-4 border border-white/20">
            <Scissors className="w-8 h-8 text-amber-300" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-white tracking-wide">Boutique Manager</h1>
          <p className="text-amber-200/70 mt-1 text-sm tracking-wider uppercase">Ladies Tailor Management</p>
        </div>

        <div className="bg-[#FDF6EE] rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-serif font-semibold text-[#6D1A2A] mb-6 text-center">Owner Sign In</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-[#6D1A2A]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#C9922A]/40 focus:border-[#C9922A] text-[#3d0e17] transition"
                placeholder="Enter username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-[#6D1A2A]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#C9922A]/40 focus:border-[#C9922A] text-[#3d0e17] transition"
                placeholder="Enter password"
                required
              />
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full py-3 rounded-lg bg-[#6D1A2A] text-white font-semibold text-sm tracking-wide hover:bg-[#5a1522] transition disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs text-[#6D1A2A]/40 mt-6">
            Default: admin / admin123
          </p>
        </div>
      </div>
    </div>
  );
}
