import { motion } from "framer-motion";
import { Heart, Star } from "lucide-react";

interface GameUIProps {
  score: number;
  streak: number;
}

export function GameUI({ score, streak }: GameUIProps) {
  return (
    <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-start z-50 pointer-events-none">
      <motion.div 
        initial={{ y: -50 }} 
        animate={{ y: 0 }}
        className="bg-white/90 backdrop-blur rounded-2xl p-3 shadow-lg flex items-center gap-3 border border-slate-200"
      >
        <div className="bg-accent/20 p-2 rounded-xl">
          <Star className="w-6 h-6 text-accent fill-accent" />
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Score</p>
          <p className="text-2xl font-display font-bold text-foreground leading-none">{score}</p>
        </div>
      </motion.div>

      {streak > 1 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-gradient-to-r from-primary to-purple-500 text-white px-4 py-2 rounded-full shadow-lg border-2 border-white transform rotate-2"
        >
          <span className="font-bold font-display text-lg">🔥 {streak}x Streak!</span>
        </motion.div>
      )}
    </div>
  );
}
