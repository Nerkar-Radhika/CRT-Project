import { useState } from "react";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Scissors } from "lucide-react";

export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.owner);
        setLocation("/");
      },
      onError: () => setError("Invalid username or password"),
    },
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.owner);
        setLocation("/");
      },
      onError: (err: unknown) => {
        const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
        setError(msg ?? "Registration failed. Please try again.");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "login") {
      loginMutation.mutate({ data: { username, password } });
    } else {
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters");
        return;
      }
      registerMutation.mutate({ data: { username, password, shopName } });
    }
  };

  const switchMode = (m: "login" | "register") => {
    setMode(m);
    setError("");
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setShopName("");
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "linear-gradient(135deg, #6D1A2A 0%, #8B2236 40%, #3d0e17 100%)" }}
    >
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 backdrop-blur mb-4 border border-white/20">
            <Scissors className="w-8 h-8 text-amber-300" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-white tracking-wide">Boutique Manager</h1>
          <p className="text-amber-200/70 mt-1 text-sm tracking-wider uppercase">Ladies Tailor Management</p>
        </div>

        <div className="bg-[#FDF6EE] rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex border-b border-[#6D1A2A]/10">
            <button
              onClick={() => switchMode("login")}
              className={`flex-1 py-4 text-sm font-semibold tracking-wide transition-colors ${
                mode === "login"
                  ? "bg-[#6D1A2A] text-white"
                  : "text-[#6D1A2A]/60 hover:text-[#6D1A2A] hover:bg-[#6D1A2A]/5"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => switchMode("register")}
              className={`flex-1 py-4 text-sm font-semibold tracking-wide transition-colors ${
                mode === "register"
                  ? "bg-[#6D1A2A] text-white"
                  : "text-[#6D1A2A]/60 hover:text-[#6D1A2A] hover:bg-[#6D1A2A]/5"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-8">
            <h2 className="text-xl font-serif font-semibold text-[#6D1A2A] mb-6 text-center">
              {mode === "login" ? "Owner Sign In" : "Create New Account"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Shop / Boutique Name</label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#6D1A2A]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#C9922A]/40 focus:border-[#C9922A] text-[#3d0e17] transition"
                    placeholder="e.g. Priya's Boutique"
                    required
                  />
                </div>
              )}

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
                  placeholder={mode === "register" ? "Min 6 characters" : "Enter password"}
                  required
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-sm font-medium text-[#3d0e17] mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#6D1A2A]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#C9922A]/40 focus:border-[#C9922A] text-[#3d0e17] transition"
                    placeholder="Re-enter password"
                    required
                  />
                </div>
              )}

              {error && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3 rounded-lg bg-[#6D1A2A] text-white font-semibold text-sm tracking-wide hover:bg-[#5a1522] transition disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {isPending
                  ? mode === "login" ? "Signing in..." : "Creating account..."
                  : mode === "login" ? "Sign In" : "Create Account"}
              </button>
            </form>

            {mode === "login" && (
              <p className="text-center text-xs text-[#6D1A2A]/40 mt-6">
                Default: admin / admin123
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
