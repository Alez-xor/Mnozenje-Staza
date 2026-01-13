import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateScore } from "@/hooks/use-scores";
import { motion } from "framer-motion";
import { RotateCcw, Home, Trophy, Save } from "lucide-react";
import { Character } from "@/components/Character";

export default function GameOver() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const score = parseInt(searchParams.get("score") || "0");
  
  const [username, setUsername] = useState("");
  const createScore = useCreateScore();

  const handleSave = async () => {
    if (!username.trim()) return;
    
    try {
      await createScore.mutateAsync({ username, score });
      setLocation("/leaderboard");
    } catch (err) {
      console.error(err);
      // Toast would be handled by a global error handler ideally
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-background">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-border"
      >
        <div className="bg-primary/10 p-8 text-center border-b border-border">
          <div className="mb-6 flex justify-center">
            <Character state="sad" />
          </div>
          <h1 className="text-4xl font-display font-bold text-primary mb-2">Game Over!</h1>
          <p className="text-muted-foreground">Nice hopping!</p>
        </div>

        <div className="p-8 space-y-8">
          <div className="text-center">
            <p className="text-sm font-bold uppercase text-muted-foreground tracking-wider mb-2">Final Score</p>
            <p className="text-6xl font-display font-bold text-foreground">{score}</p>
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground ml-1">
              Enter your name to save score:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Math Wizard"
                maxLength={12}
                className="flex-1 px-4 py-3 rounded-xl border-2 border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold text-lg"
              />
              <button 
                onClick={handleSave}
                disabled={!username.trim() || createScore.isPending}
                className="btn-pop bg-accent text-accent-foreground px-4 py-3 rounded-xl font-bold disabled:opacity-50 disabled:transform-none"
              >
                {createScore.isPending ? "..." : <Save className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => setLocation("/game")}
              className="btn-pop bg-secondary text-secondary-foreground py-4 rounded-xl font-bold flex flex-col items-center gap-2"
            >
              <RotateCcw className="w-6 h-6" />
              Play Again
            </button>
            <button 
              onClick={() => setLocation("/")}
              className="btn-pop bg-muted text-muted-foreground py-4 rounded-xl font-bold flex flex-col items-center gap-2 hover:bg-muted/80"
            >
              <Home className="w-6 h-6" />
              Home
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
