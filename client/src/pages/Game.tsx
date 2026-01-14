import { useState, useEffect, useMemo, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Character } from "@/components/Character";
import { GameUI } from "@/components/GameUI";
import { Key, DoorOpen, Delete, CornerDownLeft, Ban, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";

const ROWS = 7;
const COLS = 6;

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

  // Dragon state
  const [dragonPos, setDragonPos] = useState({ x: COLS - 1, y: ROWS - 1 });
  const dragonIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const generateGrid = (lvl: number, currentPos: {x: number, y: number}) => {
    let newGrid: GridCell[][] = [];
    const maxFactor = Math.min(10, 3 + lvl);
    
    const isConnected = (g: GridCell[][]) => {
      const visited = new Set<string>();
      const queue: {x: number, y: number}[] = [{x: 0, y: 0}];
      visited.add("0,0");
      let count = 0;
      
      while (queue.length > 0) {
        const {x, y} = queue.shift()!;
        count++;
        
        const neighbors = [
          {dx: 1, dy: 0}, {dx: -1, dy: 0}, {dx: 0, dy: 1}, {dx: 0, dy: -1}
        ];
        
        for (const n of neighbors) {
          const nx = x + n.dx;
          const ny = y + n.dy;
          if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !g[ny][nx].isWall && !visited.has(`${nx},${ny}`)) {
            visited.add(`${nx},${ny}`);
            queue.push({x: nx, y: ny});
          }
        }
      }
      
      const totalAccessible = g.flat().filter(c => !c.isWall).length;
      return count === totalAccessible;
    };

    let attempts = 0;
    while (attempts < 50) {
      newGrid = [];
      for (let y = 0; y < ROWS; y++) {
        const row: GridCell[] = [];
        for (let x = 0; x < COLS; x++) {
          const a = Math.floor(Math.random() * (maxFactor - 2 + 1)) + 2;
          const b = Math.floor(Math.random() * 10) + 1;
          const isWall = lvl > 1 && Math.random() < 0.2 && (x !== currentPos.x || y !== currentPos.y);
          row.push({ a, b, result: a * b, isWall });
        }
        newGrid.push(row);
      }
      
      if (isConnected(newGrid)) break;
      attempts++;
    }
    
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

    // Reset dragon
    if (newLevel > 3) {
      setDragonPos({ x: COLS - 1, y: ROWS - 1 });
    }

    const maxFactor = Math.min(10, 3 + newLevel);
    setGrid(ensureUniqueDirections(newGrid, startPos, maxFactor));
    setInputValue("");
  };

  useEffect(() => {
    resetLevel(1);
    return () => {
      if (dragonIntervalRef.current) clearInterval(dragonIntervalRef.current);
    };
  }, []);

  // Dragon movement logic
  useEffect(() => {
    if (dragonIntervalRef.current) clearInterval(dragonIntervalRef.current);

    if (level > 3) {
      const baseSpeed = 3000;
      const reduction = (level - 4) * 200;
      const speed = Math.max(1000, baseSpeed - reduction);

      dragonIntervalRef.current = setInterval(() => {
        setDragonPos(prev => {
          let nextX = prev.x;
          let nextY = prev.y;

          // Potential moves for the dragon
          const candidates: { x: number; y: number; dist: number }[] = [];
          
          const dragonDirections = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
          ];

          for (const d of dragonDirections) {
            const tx = prev.x + d.dx;
            const ty = prev.y + d.dy;
            
            // Dragon must stay within bounds and not move into walls
            if (tx >= 0 && tx < COLS && ty >= 0 && ty < ROWS && !grid[ty][tx].isWall) {
              const distance = Math.abs(pos.x - tx) + Math.abs(pos.y - ty);
              candidates.push({ x: tx, y: ty, dist: distance });
            }
          }

          if (candidates.length > 0) {
            // Sort candidates by distance to player (Manhattan distance)
            candidates.sort((a, b) => a.dist - b.dist);
            
            // Pick the best move (the one that minimizes distance to player)
            nextX = candidates[0].x;
            nextY = candidates[0].y;
          }

          // Check for collision after move
          if (nextX === pos.x && nextY === pos.y) {
            handleGameOver();
          }

          return { x: nextX, y: nextY };
        });
      }, speed);
    }

    return () => {
      if (dragonIntervalRef.current) clearInterval(dragonIntervalRef.current);
    };
  }, [level, pos.x, pos.y]);

  const handleGameOver = () => {
    setCharacterState("sad");
    setStreak(0);
    setInputValue("");
    if (dragonIntervalRef.current) clearInterval(dragonIntervalRef.current);
    setTimeout(() => {
      setCharacterState("idle");
      setLocation(`/game-over?score=${score}`);
    }, 1000);
  };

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
      
      // Check dragon collision before move
      if (level > 3 && nextPos.x === dragonPos.x && nextPos.y === dragonPos.y) {
        handleGameOver();
        return;
      }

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
      handleGameOver();
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleNumberInput(e.key);
      } else if (e.key === "Backspace") {
        handleDelete();
      } else if (e.key === "Enter") {
        handleEnter();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputValue, pos, grid, hasKey, level, dragonPos]);

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center justify-start p-2 pt-12 md:p-4 md:pt-16 overflow-x-hidden">
      <GameUI score={score} streak={streak} />

      <div className="flex flex-col lg:flex-row items-center lg:items-center justify-center gap-4 w-full max-w-7xl mt-4 px-2">
        {/* Grid Section */}
        <div className="w-full flex justify-center lg:w-auto">
          <div className="relative bg-white/50 backdrop-blur rounded-xl p-1.5 sm:p-2 shadow-2xl border-2 sm:border-4 border-white w-fit max-w-full">
            <div className="grid grid-cols-6 gap-0.5 sm:gap-1 bg-slate-200 p-0.5 sm:p-1 rounded-lg">
              {grid.map((row, y) => 
                row.map((cell, x) => {
                  const isPlayer = pos.x === x && pos.y === y;
                  const isKey = keyPos.x === x && keyPos.y === y && !hasKey;
                  const isDoor = doorPos.x === x && doorPos.y === y;
                  const isDragon = level > 3 && dragonPos.x === x && dragonPos.y === y;
                  const isAdjacent = Math.abs(pos.x - x) + Math.abs(pos.y - y) === 1;

                  if (cell.isWall) {
                    return (
                      <div 
                        key={`${x}-${y}`} 
                        className="w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-slate-300 rounded-md flex items-center justify-center opacity-40 shadow-inner"
                      >
                        <Ban className="w-4 h-4 sm:w-8 sm:h-8 text-slate-500" />
                      </div>
                    );
                  }

                  return (
                    <div 
                      key={`${x}-${y}`} 
                      className={`w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-white rounded-md flex flex-col items-center justify-center relative transition-all border-2 ${isAdjacent ? 'border-primary/40 bg-primary/10 shadow-inner' : 'border-transparent'}`}
                    >
                      <span className="text-[10px] xs:text-xs sm:text-xl md:text-2xl font-black text-slate-800 leading-none">{cell.a}×{cell.b}</span>
                      {isDoor && <DoorOpen className={`w-3 h-3 sm:w-6 sm:h-6 mt-0.5 ${hasKey ? 'text-green-500' : 'text-slate-300'}`} />}
                      {isKey && <Key className="w-3 h-3 sm:w-5 sm:h-5 text-yellow-500 animate-bounce mt-0.5" />}
                      {isDragon && (
                        <motion.div 
                          layoutId="dragon"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute inset-0 flex items-center justify-center z-10 text-red-500"
                        >
                          <Flame className="w-4 h-4 sm:w-10 sm:h-10 fill-red-500 animate-pulse" />
                        </motion.div>
                      )}
                      {isPlayer && (
                        <motion.div layoutId="player" className="absolute inset-0 flex items-center justify-center z-20 bg-white/80 rounded-md">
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

        {/* Numeric Keypad Section */}
        <div className="w-full max-w-[320px] sm:max-w-[400px] flex flex-col gap-2 sm:gap-4">
          <div className="bg-white/90 backdrop-blur-md p-3 sm:p-4 rounded-3xl shadow-xl border border-white/20">
            <div className="bg-slate-100 rounded-2xl p-2 sm:p-3 mb-2 sm:mb-4 text-center">
              <p className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider mb-0.5">Your Answer</p>
              <div className="text-2xl sm:text-4xl font-display font-bold text-primary min-h-[2.5rem] sm:min-h-[3rem] flex items-center justify-center">
                {inputValue || " "}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <Button 
                  key={num} 
                  variant="outline" 
                  className="h-10 sm:h-16 text-xl sm:text-2xl font-bold rounded-xl hover-elevate bg-white shadow-sm"
                  onClick={() => handleNumberInput(num.toString())}
                >
                  {num}
                </Button>
              ))}
              <Button 
                variant="ghost" 
                className="h-10 sm:h-16 text-xl sm:text-2xl font-bold rounded-xl hover-elevate bg-slate-100 text-destructive"
                onClick={handleDelete}
              >
                <Delete className="w-5 h-5 sm:w-6 sm:h-6" />
              </Button>
              <Button 
                variant="outline" 
                className="h-10 sm:h-16 text-xl sm:text-2xl font-bold rounded-xl hover-elevate bg-white shadow-sm"
                onClick={() => handleNumberInput("0")}
              >
                0
              </Button>
              <Button 
                variant="default" 
                className="h-10 sm:h-16 text-xl sm:text-2xl font-bold rounded-xl hover-elevate shadow-md"
                onClick={handleEnter}
              >
                <CornerDownLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
