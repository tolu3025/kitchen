import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Truck, User, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export function DemoRoleBar() {
  const { isDemoMode, user, roles, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!isDemoMode) return null;

  const activeLabel = roles.includes("admin")
    ? "Admin"
    : roles.includes("driver")
    ? "Driver"
    : user
    ? "Customer"
    : "Guest";

  return (
    <div className="fixed bottom-20 right-4 md:bottom-4 md:left-4 md:right-auto z-50">
      {open ? (
        <div className="w-72 rounded-2xl border border-border bg-card/95 backdrop-blur-md p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              Demo Mode Switcher
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground p-1"
              aria-label="Collapse demo switcher"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            No Supabase keys set — switch roles instantly to test every route:
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            <button
              onClick={() => {
                switchDemoRole("customer");
                toast.success("Switched to Customer (Amina Okafor)");
                navigate("/orders");
                setOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold hover:bg-secondary transition-colors text-left"
            >
              <User className="w-4 h-4 text-primary" />
              Customer → My Orders
            </button>
            <button
              onClick={() => {
                switchDemoRole("admin");
                toast.success("Switched to Admin (Batife Admin)");
                navigate("/admin");
                setOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold hover:bg-secondary transition-colors text-left"
            >
              <Shield className="w-4 h-4 text-primary" />
              Admin → /admin Dashboard
            </button>
            <button
              onClick={() => {
                switchDemoRole("driver");
                toast.success("Switched to Driver (Tunde Adebayo)");
                navigate("/driver");
                setOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold hover:bg-secondary transition-colors text-left"
            >
              <Truck className="w-4 h-4 text-accent" />
              Driver → /driver Dashboard
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-border bg-card/95 backdrop-blur-md px-3.5 py-2 text-xs font-semibold shadow-lg hover:border-primary/60 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Demo: {activeLabel}</span>
          <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
