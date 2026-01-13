import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Character } from "@/components/Character";
import { GameUI } from "@/components/GameUI";
import { Key, DoorOpen, Delete, CornerDownLeft, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";

const ROWS = 6;
const COLS = 7;

interface GridCell {
  a: number;
  b: number;
  result: number;
  isWall: boolean;
}

export default function Game() {
  const [, setLocation] = useLocation();
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hasKey, setHasKey] = useState(false);
  const [characterState, setCharacterState] = useState<"idle" | "jumping" | "happy" | "sad">("idle");
  const [level, setLevel] = useState(1);
  const [inputValue, setInputValue] = useState("");

  const [grid, setGrid] = useState<GridCell[][]>([]);
  const [keyPos, setKeyPos] = useState({ x: 3, y: 3 });
  const [doorPos, setDoorPos] = useState({ x: COLS - 1, y: ROWS - 1 });

  const generateGrid = (lvl: number, currentPos: {x: number, y: number}) => {
    const newGrid: GridCell[][] = [];
    const maxFactor = Math.min(10, 3 + lvl);
    
    for (let y = 0; y < ROWS; y++) {
      const row: GridCell[] = [];
      for (let x = 0; x < COLS; x++) {
        const a = Math.floor(Math.random() * (maxFactor - 2 + 1)) + 2;
        const b = Math.floor(Math.random() * 10) + 1;
        // Starting from level 2, add some walls (approx 15% of cells)
        const isWall = lvl > 1 && Math.random() < 0.15 && (x !== currentPos.x || y !== currentPos.y);
        row.push({ a, b, result: a * b, isWall });
      }
      newGrid.push(row);
    }
    
    // Ensure Key and Door are not on walls
    return newGrid;
  };

  const ensureUniqueDirections = (currentGrid: GridCell[][], playerPos: {x: number, y: number}, maxFactor: number) => {
    const directions = [
      { dx: 0, dy: -1 }, // Up
      { dx: 0, dy: 1 },  // Down
      { dx: -1, dy: 0 }, // Left
      { dx: 1, dy: 0 },  // Right
    ];

    const resultsInVicinity = new Set<number>();
    
    for (const dir of directions) {
      const nx = playerPos.x + dir.dx;
      const ny = playerPos.y + dir.dy;
      
      if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
        let cell = currentGrid[ny][nx];
        // If it's a wall, we don't need a unique result, but let's clear results for clarity
        if (cell.isWall) continue;

        while (resultsInVicinity.has(cell.result)) {
          const a = Math.floor(Math.random() * (maxFactor - 2 + 1)) + 2;
          const b = Math.floor(Math.random() * 10) + 1;
          cell = { ...cell, a, b, result: a * b };
        }
        currentGrid[ny][nx] = cell;
        resultsInVicinity.add(cell.result);
      }
    }
    return currentGrid;
  };

  const resetLevel = (newLevel: number) => {
    setHasKey(false);
    const startPos = { x: 0, y: 0 };
    setPos(startPos);
    setLevel(newLevel);
    
    let newGrid = generateGrid(newLevel, startPos);
    
    // Position Key and Door, and ensure they aren't walls
    let kX, kY;
    do {
      kX = Math.floor(Math.random() * COLS);
      kY = Math.floor(Math.random() * ROWS);
    } while (Math.abs(kX) + Math.abs(kY) < 3 || newGrid[kY][kX].isWall);
    setKeyPos({ x: kX, y: kY });
    newGrid[kY][kX].isWall = false;

    let dX, dY;
    do {
      dX = Math.floor(Math.random() * COLS);
      dY = Math.floor(Math.random() * ROWS);
    } while ((Math.abs(dX - kX) + Math.abs(dY - kY) < 2) || (dX === 0 && dY === 0) || newGrid[dY][dX].isWall);
    setDoorPos({ x: dX, y: dY });
    newGrid[dY][dX].isWall = false;

    // Finally ensure directions from start are unique
    const maxFactor = Math.min(10, 3 + newLevel);
    setGrid(ensureUniqueDirections(newGrid, startPos, maxFactor));
    setInputValue("");
  };

  useEffect(() => {
    resetLevel(1);
  }, []);

  const handleNumberInput = (num: string) => {
    if (inputValue.length < 3) {
      setInputValue(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setInputValue(prev => prev.slice(0, -1));
  };

  const handleEnter = () => {
    const answer = parseInt(inputValue);
    if (isNaN(answer)) return;

    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ];

    let foundMove = null;
    for (const dir of directions) {
      const nx = pos.x + dir.dx;
      const ny = pos.y + dir.dy;
      
      if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
        if (!grid[ny][nx].isWall && grid[ny][nx].result === answer) {
          foundMove = { x: nx, y: ny };
          break;
        }
      }
    }

    if (foundMove) {
      const nextPos = foundMove;
      setPos(nextPos);
      setScore(s => s + 10);
      setStreak(s => s + 1);
      setCharacterState("jumping");
      setInputValue("");
      
      const maxFactor = Math.min(10, 3 + level);
      setGrid(prev => ensureUniqueDirections([...prev.map(row => [...row])], nextPos, maxFactor));

      if (nextPos.x === keyPos.x && nextPos.y === keyPos.y && !hasKey) {
        setHasKey(true);
        confetti({ particleCount: 50, spread: 40, origin: { y: 0.8 } });
      }
      
      if (nextPos.x === doorPos.x && nextPos.y === doorPos.y && hasKey) {
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
        setTimeout(() => resetLevel(level + 1), 1000);
      }

      setTimeout(() => setCharacterState("idle"), 500);
    } else {
      setCharacterState("sad");
      setStreak(0);
      setInputValue("");
      setTimeout(() => {
        setCharacterState("idle");
        setLocation(`/game-over?score=${score}`);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center justify-start p-4 pt-16">
      <GameUI score={score} streak={streak} />

      <div className="w-full max-w-4xl overflow-auto mb-4 custom-scrollbar">
        <div className="relative bg-white/50 backdrop-blur rounded-xl p-2 shadow-2xl border-4 border-white inline-block min-w-max mx-auto">
          <div className="grid grid-cols-7 gap-1 bg-slate-200 p-1 rounded-lg">
            {grid.map((row, y) => 
              row.map((cell, x) => {
                const isPlayer = pos.x === x && pos.y === y;
                const isKey = keyPos.x === x && keyPos.y === y && !hasKey;
                const isDoor = doorPos.x === x && doorPos.y === y;
                const isAdjacent = Math.abs(pos.x - x) + Math.abs(pos.y - y) === 1;

                if (cell.isWall) {
                  return (
                    <div 
                      key={`${x}-${y}`} 
                      className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-300 rounded-md flex items-center justify-center border-2 border-transparent opacity-40 shadow-inner"
                    >
                      <Ban className="w-8 h-8 text-slate-500" />
                    </div>
                  );
                }

                return (
                  <div 
                    key={`${x}-${y}`} 
                    className={`w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-md flex flex-col items-center justify-center relative transition-all border-2 ${isAdjacent ? 'border-primary/30 bg-primary/5 shadow-inner' : 'border-transparent'}`}
                  >
                    <span className="text-xs sm:text-base font-black text-slate-700">{cell.a}×{cell.b}</span>
                    {isDoor && <DoorOpen className={`w-6 h-6 mt-1 ${hasKey ? 'text-green-500' : 'text-slate-300'}`} />}
                    {isKey && <Key className="w-5 h-5 text-yellow-500 animate-bounce mt-1" />}
                    {isPlayer && (
                      <motion.div layoutId="player" className="absolute inset-0 flex items-center justify-center z-10 bg-white/80 rounded-md">
                        <Character state={characterState} />
                      </motion.div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="w-full max-w-md bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-2xl border border-white/20 mt-auto">
        <div className="bg-slate-100 rounded-2xl p-4 mb-4 text-center">
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">Your Answer</p>
          <div className="text-4xl font-display font-bold text-primary min-h-[3rem]">
            {inputValue || " "}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <Button 
              key={num} 
              variant="outline" 
              className="h-14 text-2xl font-bold rounded-xl hover-elevate bg-white"
              onClick={() => handleNumberInput(num.toString())}
            >
              {num}
            </Button>
          ))}
          <Button 
            variant="ghost" 
            className="h-14 text-2xl font-bold rounded-xl hover-elevate bg-slate-100 text-destructive"
            onClick={handleDelete}
          >
            <Delete className="w-6 h-6" />
          </Button>
          <Button 
            variant="outline" 
            className="h-14 text-2xl font-bold rounded-xl hover-elevate bg-white"
            onClick={() => handleNumberInput("0")}
          >
            0
          </Button>
          <Button 
            variant="default" 
            className="h-14 text-2xl font-bold rounded-xl hover-elevate"
            onClick={handleEnter}
          >
            <CornerDownLeft className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
