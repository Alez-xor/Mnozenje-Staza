import { Link } from "wouter";
import { useScores } from "@/hooks/use-scores";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Medal } from "lucide-react";
import { format } from "date-fns"; // Standard date formatting if needed, but native works too

export default function Leaderboard() {
  const { data: scores, isLoading } = useScores();

  // Sort scores desc
  const sortedScores = scores?.sort((a, b) => b.score - a.score) || [];

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <button className="p-3 bg-white rounded-xl border border-border shadow-sm hover:shadow hover:bg-gray-50 transition-all">
            <ArrowLeft className="w-6 h-6 text-foreground" />
          </button>
        </Link>
        <h1 className="text-3xl font-display font-bold text-foreground">Leaderboard</h1>
      </div>

      <div className="card-glass rounded-3xl overflow-hidden p-1">
        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            Loading Top Hoppers...
          </div>
        ) : sortedScores.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-border" />
            <p>No scores yet. Be the first!</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {sortedScores.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-4 p-4 md:p-6 ${index < 3 ? 'bg-white/50' : 'bg-transparent'}`}
              >
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center font-display font-bold text-xl text-muted-foreground">
                  {index === 0 && <Medal className="w-8 h-8 text-yellow-400 fill-yellow-400" />}
                  {index === 1 && <Medal className="w-8 h-8 text-slate-400 fill-slate-400" />}
                  {index === 2 && <Medal className="w-8 h-8 text-amber-600 fill-amber-600" />}
                  {index > 2 && <span>{index + 1}</span>}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground truncate text-lg">{entry.username}</p>
                  <p className="text-xs text-muted-foreground">
                    {entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : 'Just now'}
                  </p>
                </div>
                
                <div className="font-display font-bold text-2xl text-primary tabular-nums">
                  {entry.score}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
