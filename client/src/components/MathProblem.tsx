import { motion, AnimatePresence } from "framer-motion";
import { useMemo } from "react";

interface MathProblemProps {
  factorA: number;
  factorB: number;
  onAnswer: (isCorrect: boolean) => void;
}

export function MathProblem({ factorA, factorB, onAnswer }: MathProblemProps) {
  const correctAnswer = factorA * factorB;

  // Generate 3 random wrong answers
  const options = useMemo(() => {
    const opts = new Set<number>();
    opts.add(correctAnswer);
    
    while (opts.size < 4) {
      // Generate plausible wrong answers (close to correct answer)
      const offset = Math.floor(Math.random() * 10) - 5;
      const wrong = correctAnswer + offset;
      if (wrong > 0 && wrong !== correctAnswer) {
        opts.add(wrong);
      } else {
        // Fallback for edge cases
        opts.add(Math.floor(Math.random() * 100) + 1);
      }
    }
    
    return Array.from(opts).sort(() => Math.random() - 0.5); // Shuffle
  }, [factorA, factorB, correctAnswer]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${factorA}-${factorB}`}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="w-full max-w-md mx-auto"
      >
        <div className="card-glass rounded-3xl p-6 md:p-8 text-center mb-6">
          <h2 className="text-2xl font-bold text-muted-foreground mb-2">Solve this!</h2>
          <div className="text-6xl md:text-7xl font-display font-bold text-primary mb-4 tracking-wider">
            {factorA} × {factorB} = ?
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => onAnswer(option === correctAnswer)}
              className={`
                btn-pop py-6 text-3xl font-bold rounded-2xl
                ${option === correctAnswer 
                  ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90' 
                  : 'bg-white text-foreground hover:bg-gray-50'
                }
              `}
            >
              {option}
            </button>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
