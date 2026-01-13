import { motion } from "framer-motion";

interface CharacterProps {
  state: "idle" | "jumping" | "happy" | "sad";
}

export function Character({ state }: CharacterProps) {
  // Simple SVG Character - A cute blob creature
  return (
    <div className="relative w-24 h-24 sm:w-32 sm:h-32">
      <motion.div
        animate={state}
        variants={{
          idle: { y: [0, -5, 0], scale: 1, transition: { repeat: Infinity, duration: 2 } },
          jumping: { y: -50, scale: [1, 1.1, 0.9, 1], rotate: [0, -10, 10, 0], transition: { duration: 0.5 } },
          happy: { scale: [1, 1.2, 1], rotate: [0, 360, 0], transition: { duration: 0.8 } },
          sad: { x: [-5, 5, -5, 5, 0], rotate: [0, -5, 5, -5, 0], transition: { duration: 0.4 } },
        }}
        className="w-full h-full"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
          {/* Body */}
          <circle cx="50" cy="50" r="45" fill="#FF6B9C" stroke="#fff" strokeWidth="3" />
          
          {/* Eyes */}
          <circle cx="35" cy="45" r="5" fill="#333" />
          <circle cx="65" cy="45" r="5" fill="#333" />
          
          {/* Cheeks */}
          <circle cx="30" cy="55" r="4" fill="#FF9EBC" opacity="0.6" />
          <circle cx="70" cy="55" r="4" fill="#FF9EBC" opacity="0.6" />
          
          {/* Mouth - Changes based on state */}
          {state === 'sad' ? (
             <path d="M 35 65 Q 50 55 65 65" stroke="#333" strokeWidth="3" fill="none" />
          ) : (
             <path d="M 35 60 Q 50 75 65 60" stroke="#333" strokeWidth="3" fill="none" />
          )}
          
          {/* Shine */}
          <ellipse cx="70" cy="25" rx="10" ry="5" fill="white" opacity="0.4" transform="rotate(-45 70 25)" />
        </svg>
      </motion.div>
      
      {/* Shadow */}
      <motion.div 
        animate={state === 'jumping' ? { scale: 0.5, opacity: 0.3 } : { scale: 1, opacity: 0.5 }}
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-black/20 rounded-full blur-sm -z-10"
      />
    </div>
  );
}
