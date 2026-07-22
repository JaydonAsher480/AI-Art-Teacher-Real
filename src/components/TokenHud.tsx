import { motion, AnimatePresence } from "framer-motion";
import { Coins, Lock, Sparkles } from "lucide-react";
import { useReward, UNLOCK_THRESHOLDS } from "@/context/RewardContext";

export default function TokenHud() {
  const { tokens, totalEarned, unlocks } = useReward();

  const nextThreshold = UNLOCK_THRESHOLDS.find((t) => totalEarned < t.tokens);
  const prevThreshold = [...UNLOCK_THRESHOLDS].reverse().find((t) => totalEarned >= t.tokens);
  const progressToNext = nextThreshold
    ? ((totalEarned - (prevThreshold?.tokens ?? 0)) / (nextThreshold.tokens - (prevThreshold?.tokens ?? 0))) * 100
    : 100;

  return (
    <div className="flex items-center gap-3">
      {/* Token counter */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-sand/60 rounded-full px-4 py-2 shadow-card-soft"
      >
        <Coins size={18} className="text-accent-amber" />
        <span className="font-display font-bold text-deep-earth text-lg tabular-nums">{tokens}</span>
        <span className="text-muted-brown text-xs font-medium">tokens</span>
      </motion.div>

      {/* Next unlock progress */}
      <AnimatePresence mode="wait">
        {nextThreshold && (
          <motion.div
            key={nextThreshold.label}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="hidden sm:flex items-center gap-2.5 bg-white/70 backdrop-blur-sm border border-sand/60 rounded-full pl-3 pr-4 py-2 shadow-card-soft"
          >
            <Lock size={14} className="text-warm-taupe" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] text-muted-brown font-medium leading-none">{nextThreshold.label}</span>
              <div className="w-28 h-1.5 rounded-full bg-sand/50 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent-amber to-accent-amber-light"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressToNext}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
            <span className="text-[10px] text-muted-brown font-semibold tabular-nums">
              {totalEarned}/{nextThreshold.tokens}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All unlocked badge */}
      {!nextThreshold && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-accent-amber-light/20 to-pastel-blush/40 border border-accent-amber-light/40 rounded-full px-3 py-2 shadow-card-soft"
        >
          <Sparkles size={14} className="text-accent-amber" />
          <span className="text-[10px] font-semibold text-deep-earth">All unlocked!</span>
        </motion.div>
      )}
    </div>
  );
}
