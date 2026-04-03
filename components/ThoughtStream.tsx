import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const ThoughtStream = ({ thoughts }: { thoughts: string[] }) => {
  return (
    <div className="space-y-2 font-mono text-[10px] text-white/40 h-full overflow-hidden">
      <AnimatePresence mode="popLayout">
        {thoughts.map((t, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex gap-3 border-l border-emerald-500/30 pl-3 py-1"
          >
            <span className="text-emerald-400/50">[{new Date().toLocaleTimeString()}]</span>
            <span className="text-white/60">{t}</span>
          </motion.div>
        )).reverse()}
      </AnimatePresence>
    </div>
  );
};
