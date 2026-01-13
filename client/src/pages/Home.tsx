import { Link } from "wouter";
import { motion } from "framer-motion";
import { Play, Trophy, BookOpen } from "lucide-react";
import { Character } from "@/components/Character";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-primary/10 rounded-full blur-xl animate-float" />
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-secondary/10 rounded-full blur-xl animate-float" style={{ animationDelay: "1s" }} />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center z-10"
      >
        <div className="mb-8 flex justify-center">
          <Character state="happy" />
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-foreground mb-4 drop-shadow-sm leading-tight">
          Math <span className="text-primary inline-block transform -rotate-3">Hopper</span>
        </h1>
        
        <p className="text-xl text-muted-foreground mb-12 max-w-md mx-auto font-medium">
          Jump your way to multiplication mastery! Solve problems to keep hopping.
        </p>

        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <Link href="/game" className="w-full">
            <button className="w-full btn-pop bg-primary text-primary-foreground text-xl font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-3">
              <Play className="w-6 h-6 fill-current" />
              Start Game
            </button>
          </Link>

          <Link href="/leaderboard" className="w-full">
            <button className="w-full btn-pop bg-white text-foreground border-2 border-border text-lg font-bold py-3 px-8 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50">
              <Trophy className="w-5 h-5 text-accent fill-accent" />
              Leaderboard
            </button>
          </Link>
          
          <div className="mt-8 pt-6 border-t border-border/50">
            <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
              <BookOpen className="w-4 h-4" />
              Practice multiplication tables 1-10
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
