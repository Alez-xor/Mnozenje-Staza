import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Character } from "@/components/Character";
import { MathProblem } from "@/components/MathProblem";
import { GameUI } from "@/components/GameUI";
import { Key, DoorOpen, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const GRID_SIZE = 10;

export default function Game() {
  const [, setLocation] = useLocation();
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hasKey, setHasKey] = useState(false);
  const [characterState, setCharacterState] = useState<"idle" | "jumping" | "happy" | "sad">("idle");
  const [showProblem, setShowProblem] = useState(false);
  const [pendingMove, setPendingMove] = useState<{ x: number, y: number } | null>(null);
  const [level, setLevel] = useState(1);

  // Random positions for Key and Door
  const [keyPos, setKeyPos] = useState({ x: 5, y: 5 });
  const [doorPos, setDoorPos] = useState({ x: 9, y: 9 });

  const resetLevel = (newLevel: number) => {
    setHasKey(false);
    setPos({ x: 0, y: 0 });
    setLevel(newLevel);
    
    // Key must be at least 3 steps away
    let kX, kY;
    do {
      kX = Math.floor(Math.random() * GRID_SIZE);
      kY = Math.floor(Math.random() * GRID_SIZE);
    } while (Math.abs(kX) + Math.abs(kY) < 3);
    setKeyPos({ x: kX, y: kY });

    // Door far away too
    let dX, dY;
    do {
      dX = Math.floor(Math.random() * GRID_SIZE);
      dY = Math.floor(Math.random() * GRID_SIZE);
    } while ((Math.abs(dX - kX) + Math.abs(dY - kY) < 3) || (dX === 0 && dY === 0));
    setDoorPos({ x: dX, y: dY });
  };

  useEffect(() => {
    resetLevel(1);
  }, []);

  const [problem, setProblem] = useState({ a: 2, b: 2 });

  const generateNewProblem = () => {
    const max = Math.min(10, 3 + level);
    const a = Math.floor(Math.random() * (max - 2 + 1)) + 2;
    const b = Math.floor(Math.random() * 10) + 1;
    setProblem({ a, b });
  };

  const initiateMove = (dx: number, dy: number) => {
    const nx = pos.x + dx;
    const ny = pos.y + dy;
    if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
      setPendingMove({ x: nx, y: ny });
      generateNewProblem();
      setShowProblem(true);
    }
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      if (pendingMove) {
        setPos(pendingMove);
        setScore(s => s + 10);
        setStreak(s => s + 1);
        setCharacterState("jumping");
        
        // Check collectibles
        if (pendingMove.x === keyPos.x && pendingMove.y === keyPos.y && !hasKey) {
          setHasKey(true);
          confetti({ particleCount: 50, spread: 40, origin: { y: 0.8 } });
        }
        
        // Check goal
        if (pendingMove.x === doorPos.x && pendingMove.y === doorPos.y && hasKey) {
          confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
          setTimeout(() => resetLevel(level + 1), 1000);
        }

        setTimeout(() => setCharacterState("idle"), 500);
      }
      setShowProblem(false);
      setPendingMove(null);
    } else {
      setCharacterState("sad");
      setStreak(0);
      setTimeout(() => {
        setCharacterState("idle");
        setLocation(`/game-over?score=${score}`);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center justify-center p-4">
      <GameUI score={score} streak={streak} />

      <div className="relative bg-white/50 backdrop-blur rounded-xl p-2 shadow-2xl border-4 border-white">
        <div className="grid grid-cols-10 gap-1 bg-slate-200 p-1 rounded-lg">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isPlayer = pos.x === x && pos.y === y;
            const isKey = keyPos.x === x && keyPos.y === y && !hasKey;
            const isDoor = doorPos.x === x && doorPos.y === y;

            return (
              <div 
                key={i} 
                className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white rounded-md flex items-center justify-center relative transition-colors"
              >
                {isDoor && <DoorOpen className={`w-6 h-6 ${hasKey ? 'text-green-500' : 'text-slate-300'}`} />}
                {isKey && <Key className="w-5 h-5 text-yellow-500 animate-bounce" />}
                {isPlayer && (
                  <motion.div layoutId="player" className="z-10">
                    <Character state={characterState} />
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2">
        <div />
        <Button size="icon" className="h-16 w-16 rounded-2xl" onClick={() => initiateMove(0, -1)}><ChevronUp /></Button>
        <div />
        <Button size="icon" className="h-16 w-16 rounded-2xl" onClick={() => initiateMove(-1, 0)}><ChevronLeft /></Button>
        <Button size="icon" className="h-16 w-16 rounded-2xl" onClick={() => initiateMove(0, 1)}><ChevronDown /></Button>
        <Button size="icon" className="h-16 w-16 rounded-2xl" onClick={() => initiateMove(1, 0)}><ChevronRight /></Button>
      </div>

      <AnimatePresence>
        {showProblem && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <MathProblem factorA={problem.a} factorB={problem.b} onAnswer={handleAnswer} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
