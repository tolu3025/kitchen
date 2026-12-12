import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-4">
      <h1 className="font-display font-extrabold text-7xl text-primary">404</h1>
      <p className="font-display font-bold text-xl">Oops! Page not found</p>
      <p className="font-handwritten text-2xl text-muted-foreground">
        Looks like this dish isn&apos;t on our menu
      </p>
      <Button asChild className="shadow-glow">
        <Link to="/">Return to Home</Link>
      </Button>
    </div>
  );
}
