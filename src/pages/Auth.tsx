import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UtensilsCrossed, Shield, Truck, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Auth() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signUp, isDemoMode, switchDemoRole } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp(email, password, fullName);
    setSubmitting(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(
      mode === "signin" ? "Welcome back!" : "Account created successfully!"
    );
    navigate("/menu");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative">
      <div className="absolute inset-0 gradient-warm opacity-5 pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </Button>

        <div className="rounded-3xl border border-border bg-card p-7 md:p-8 shadow-soft space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mx-auto shadow-glow">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <p className="font-display font-bold text-sm text-primary">
              Batife Kitchen
            </p>
            <h1 className="font-display font-bold text-2xl">
              {mode === "signin" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="font-handwritten text-xl text-muted-foreground">
              {mode === "signin"
                ? "Sign in to order your favorites"
                : "Join our kitchen family today"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="full-name">Full Name</Label>
                <Input
                  id="full-name"
                  placeholder="Amina Okafor"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 shadow-glow"
              disabled={submitting}
            >
              {submitting
                ? "Please wait..."
                : mode === "signin"
                ? "Sign In"
                : "Create Account"}
            </Button>
          </form>

          <div className="text-center text-xs text-muted-foreground">
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="font-semibold text-primary hover:underline"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className="font-semibold text-primary hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {isDemoMode && (
            <div className="pt-4 border-t border-border space-y-2.5">
              <p className="text-[11px] text-center font-semibold text-muted-foreground">
                Quick Demo Access (1-click sign in)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    switchDemoRole("customer");
                    toast.success("Signed in as Customer");
                    navigate("/menu");
                  }}
                >
                  <User className="w-3.5 h-3.5" />
                  Customer
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    switchDemoRole("admin");
                    toast.success("Signed in as Admin");
                    navigate("/admin");
                  }}
                >
                  <Shield className="w-3.5 h-3.5 text-primary" />
                  Admin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    switchDemoRole("driver");
                    toast.success("Signed in as Driver");
                    navigate("/driver");
                  }}
                >
                  <Truck className="w-3.5 h-3.5 text-accent" />
                  Driver
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
