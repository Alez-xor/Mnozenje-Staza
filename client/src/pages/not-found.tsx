import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <div className="card-glass p-12 rounded-3xl text-center max-w-md mx-4">
        <div className="mb-6 flex justify-center">
          <AlertTriangle className="h-16 w-16 text-destructive opacity-80" />
        </div>
        <h1 className="text-4xl font-display font-bold text-foreground mb-4">404</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Oops! The page you're looking for seems to have hopped away.
        </p>
        <Link href="/">
          <a className="inline-flex items-center justify-center rounded-xl text-sm font-bold bg-primary text-primary-foreground h-12 px-8 hover:opacity-90 transition-opacity">
            Return Home
          </a>
        </Link>
      </div>
    </div>
  );
}
