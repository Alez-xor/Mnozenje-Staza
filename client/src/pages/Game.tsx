import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Character } from "@/components/Character";
import { MathProblem } from "@/components/MathProblem";
import { GameUI } from "@/components/GameUI";

// Generate path positions for visual effect
const generatePath = (length: number) => {
  return Array.from({ length }, (_, i) => ({
    id: i,
    x: Math.sin(i * 0.5) * 80, // Zig-zag path
    y: -i * 120, // Moving up
  }));
};

export default function Game() {
  const [, setLocation] = useLocation();
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(0); // Current stone
  const [gameState, setGameState] = useState<"playing" | "gameover">("playing");
  const [characterState, setCharacterState] = useState<"idle" | "jumping" | "happy" | "sad">("idle");
  
  // Problem state
  const [problem, setProblem] = useState({ a: 2, b: 2 });
  
  // Visual path
  const path = generatePath(20);

  const generateNewProblem = () => {
    // Difficulty scales slightly with level
    const max = Math.min(10, 3 + Math.floor(level / 3)); 
    const min = Math.max(2, Math.floor(level / 5));
    
    const a = Math.floor(Math.random() * (max - min + 1)) + min;
    const b = Math.floor(Math.random() * 10) + 1;
    setProblem({ a, b });
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      // Success logic
      const streakBonus = Math.floor(streak / 3) * 5;
      setScore(s => s + 10 + streakBonus);
      setStreak(s => s + 1);
      setLevel(l => l + 1);
      
      // Animations
      setCharacterState("jumping");
      setTimeout(() => setCharacterState("happy"), 500);
      
      // Celebrate milestones
      if ((level + 1) % 5 === 0) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      
      // Next problem after delay
      setTimeout(() => {
        setCharacterState("idle");
        generateNewProblem();
      }, 1000);
      
    } else {
      // Failure logic
      setCharacterState("sad");
      setStreak(0);
      
      // Shake effect on screen? handled by component state
      
      // Slight delay then Game Over
      setTimeout(() => {
        setGameState("gameover");
        // Redirect to GameOver page with score
        // We pass score via URL params for simplicity in this generated stack
        setLocation(`/game-over?score=${score}`);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-sky-100 overflow-hidden relative">
      <GameUI score={score} streak={streak} />

      {/* Game World Container - Moves down as player moves up */}
      <motion.div 
        animate={{ y: level * 120 + 300 }}
        transition={{ type: "spring", stiffness: 50 }}
        className="absolute left-1/2 w-full max-w-lg -translate-x-1/2 bottom-0 h-full"
        style={{ transformOrigin: "bottom center" }}
      >
        {/* Path/Stones */}
        {path.map((stone, index) => (
          <div
            key={stone.id}
            className={`absolute w-32 h-16 rounded-[100%] border-b-8 border-black/10 flex items-center justify-center transition-colors duration-300
              ${index < level ? 'bg-green-400 opacity-50' : index === level ? 'bg-white' : 'bg-white/60'}
            `}
            style={{ 
              left: `calc(50% + ${stone.x}px)`, 
              bottom: `${-stone.y}px`,
              transform: 'translateX(-50%)',
              zIndex: 10
            }}
          >
            {/* Stone Detail */}
            <div className="w-20 h-8 bg-black/5 rounded-full blur-[2px]" />
          </div>
        ))}

        {/* Character follows the current stone level */}
        <div 
          className="absolute transition-all duration-500 ease-out z-20"
          style={{ 
            left: `calc(50% + ${path[level]?.x || 0}px)`, 
            bottom: `${-(path[level]?.y || 0) + 40}px`,
            transform: 'translateX(-50%)' 
          }}
        >
          <Character state={characterState} />
        </div>

        {/* Water/Background decoration */}
        <div className="absolute -bottom-[2000px] left-1/2 -translate-x-1/2 w-[200vw] h-[4000px] bg-sky-200/30 -z-10 rounded-full blur-3xl" />
      </motion.div>

      {/* Interaction Layer */}
      <div className="fixed bottom-0 left-0 right-0 p-6 pb-12 bg-gradient-to-t from-background via-background/90 to-transparent pt-32 z-50">
        <MathProblem 
          factorA={problem.a} 
          factorB={problem.b} 
          onAnswer={handleAnswer} 
        />
      </div>
    </div>
  );
}
