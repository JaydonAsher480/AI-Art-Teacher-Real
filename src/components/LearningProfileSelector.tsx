import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, X, Zap, Eye, Type, Heart, Check, RotateCcw,
  BookOpen, Gauge, MessageSquare, ArrowRight, Sparkles,
} from "lucide-react";
import { useState } from "react";
import {
  useLearningProfile,
  PROFILE_LABELS,
  PROFILE_DESCRIPTIONS,
  FEEDBACK_STYLE_LABELS,
  DETAIL_LEVEL_LABELS,
  type NeuroProfile,
  type FeedbackStyle,
  type DetailLevel,
} from "@/context/LearningProfileContext";

interface LearningProfileSelectorProps {
  open: boolean;
  onClose: () => void;
}

const PROFILE_ICONS: Record<NeuroProfile, typeof Brain> = {
  none: BookOpen,
  adhd: Zap,
  autism: Brain,
  dyslexia: Type,
  sensory: Eye,
  anxiety: Heart,
};

const PROFILE_COLORS: Record<NeuroProfile, string> = {
  none: "from-warm-taupe to-muted-brown",
  adhd: "from-accent-amber to-accent-coral",
  autism: "from-accent-sky to-accent-lavender",
  dyslexia: "from-accent-sage to-pastel-sage-dark",
  sensory: "from-accent-mint to-accent-sage",
  anxiety: "from-accent-rose to-accent-coral",
};

const PROFILES: NeuroProfile[] = ["none", "adhd", "autism", "dyslexia", "sensory", "anxiety"];

export default function LearningProfileSelector({ open, onClose }: LearningProfileSelectorProps) {
  const {
    profile, feedbackStyle, detailLevel, pacingEnabled, positiveFirst,
    oneThingAtATime, plainLanguage, customNote,
    applyPreset, setFeedbackStyle, setDetailLevel,
    setPacingEnabled, setPositiveFirst, setOneThingAtATime, setPlainLanguage,
    setCustomNote, resetAll,
  } = useLearningProfile();

  const [step, setStep] = useState(0);

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity:  1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-deep-earth/50 backdrop-blur-sm" />

          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-cream rounded-3xl shadow-card-warm border border-sand/50 w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-pastel-sky/40 via-pastel-lavender/30 to-pastel-sage/30 px-6 py-5 border-b border-sand/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-sky to-accent-lavender flex items-center justify-center shadow-sticker">
                  <Brain size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-deep-earth">Your Learning Profile</h2>
                  <p className="text-xs text-muted-brown">How would you like feedback to be delivered?</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-9 h-9 rounded-full bg-white/60 hover:bg-white flex items-center justify-center transition-colors"
                aria-label="Close"
              >
                <X size={18} className="text-deep-earth" />
              </button>
            </div>

            {/* Progress dots */}
            <div className="flex items-center justify-center gap-1.5 py-3 bg-white/30">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? "w-6 bg-accent-sky" : i < step ? "w-1.5 bg-accent-sage" : "w-1.5 bg-sand/50"
                  }`}
                />
              ))}
            </div>

            <div className="overflow-y-auto scroll-warm p-6">
              {/* Step 0: Profile selection */}
              {step === 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-muted-brown text-center mb-2">
                    We'll adapt how feedback is written and delivered. Choose what fits you best — you can change this anytime.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PROFILES.map((p) => {
                      const Icon = PROFILE_ICONS[p];
                      const active = profile === p;
                      return (
                        <button
                          key={p}
                          onClick={() => applyPreset(p)}
                          className={`text-left rounded-2xl border-2 p-4 transition-all ${
                            active
                              ? "border-accent-sky bg-pastel-sky/30 shadow-glow-sage"
                              : "border-sand/40 bg-white/50 hover:border-accent-sky/40"
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-1.5">
                            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${PROFILE_COLORS[p]} flex items-center justify-center shadow-sticker`}>
                              <Icon size={18} className="text-white" />
                            </div>
                            <span className={`font-semibold text-sm ${active ? "text-deep-earth" : "text-muted-brown"}`}>
                              {PROFILE_LABELS[p]}
                            </span>
                            {active && <Check size={16} className="text-accent-sky ml-auto" />}
                          </div>
                          <p className="text-xs text-muted-brown leading-relaxed">{PROFILE_DESCRIPTIONS[p]}</p>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-accent-sky to-accent-lavender rounded-full px-5 py-2.5 hover:shadow-glow-sage transition-all"
                    >
                      Continue <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 1: Customization */}
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-5"
                >
                  {/* Feedback Style */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare size={15} className="text-accent-amber-deep" />
                      <p className="text-xs font-semibold text-muted-brown uppercase tracking-wide">Feedback Style</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(Object.keys(FEEDBACK_STYLE_LABELS) as FeedbackStyle[]).map((s) => (
                        <button
                          key={s}
                          onClick={() => setFeedbackStyle(s)}
                          className={`rounded-xl border-2 py-2.5 text-xs font-medium transition-all ${
                            feedbackStyle === s
                              ? "border-accent-amber bg-pastel-amber/30 text-deep-earth"
                              : "border-sand/40 bg-white/50 text-muted-brown hover:border-accent-amber/30"
                          }`}
                        >
                          {FEEDBACK_STYLE_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Detail Level */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Gauge size={15} className="text-accent-sage" />
                      <p className="text-xs font-semibold text-muted-brown uppercase tracking-wide">Detail Level</p>
                    </div>
                    <div className="flex gap-2">
                      {(Object.keys(DETAIL_LEVEL_LABELS) as DetailLevel[]).map((d) => (
                        <button
                          key={d}
                          onClick={() => setDetailLevel(d)}
                          className={`flex-1 rounded-xl border-2 py-2.5 text-xs font-medium transition-all ${
                            detailLevel === d
                              ? "border-accent-sage bg-pastel-sage/30 text-deep-earth"
                              : "border-sand/40 bg-white/50 text-muted-brown hover:border-accent-sage/30"
                          }`}
                        >
                          {DETAIL_LEVEL_LABELS[d]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="space-y-2.5">
                    <ToggleRow
                      label="Pacing separators"
                      desc="Visual breaks between sections so you can process one part at a time"
                      value={pacingEnabled}
                      onChange={setPacingEnabled}
                    />
                    <ToggleRow
                      label="Strengths first"
                      desc="Always start with what works well before any growth areas"
                      value={positiveFirst}
                      onChange={setPositiveFirst}
                    />
                    <ToggleRow
                      label="One thing at a time"
                      desc="Present only one growth suggestion at a time"
                      value={oneThingAtATime}
                      onChange={setOneThingAtATime}
                    />
                    <ToggleRow
                      label="Plain language"
                      desc="Define technical art terms and use simple vocabulary"
                      value={plainLanguage}
                      onChange={setPlainLanguage}
                    />
                  </div>

                  <div className="flex justify-between pt-2">
                    <button
                      onClick={() => setStep(0)}
                      className="text-sm text-muted-brown hover:text-deep-earth font-medium transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-accent-sky to-accent-lavender rounded-full px-5 py-2.5 hover:shadow-glow-sage transition-all"
                    >
                      Continue <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Custom note + done */}
              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-5"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={15} className="text-accent-rose" />
                      <p className="text-xs font-semibold text-muted-brown uppercase tracking-wide">Anything else we should know?</p>
                    </div>
                    <p className="text-xs text-muted-brown mb-3">
                      Share any specific preferences, sensitivities, or needs. This helps your AI teacher personalize feedback just for you.
                    </p>
                    <textarea
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      placeholder="e.g., I get overwhelmed by too many suggestions at once, or I prefer very specific step-by-step instructions..."
                      rows={4}
                      className="w-full rounded-2xl border-2 border-sand/40 bg-white/60 p-4 text-sm text-deep-earth placeholder:text-warm-taupe/60 outline-none focus:border-accent-sky/50 transition-colors resize-none"
                    />
                  </div>

                  {/* Summary */}
                  <div className="bg-gradient-to-br from-pastel-sky/20 to-pastel-sage/15 rounded-2xl border border-accent-sky/20 p-4">
                    <p className="text-xs font-semibold text-muted-brown uppercase tracking-wide mb-2">Your Settings</p>
                    <div className="space-y-1.5 text-sm text-deep-earth">
                      <p>Profile: <span className="font-semibold">{PROFILE_LABELS[profile]}</span></p>
                      <p>Style: <span className="font-semibold">{FEEDBACK_STYLE_LABELS[feedbackStyle]}</span></p>
                      <p>Detail: <span className="font-semibold">{DETAIL_LEVEL_LABELS[detailLevel]}</span></p>
                      <p>Pacing: <span className="font-semibold">{pacingEnabled ? "On" : "Off"}</span> · Strengths first: <span className="font-semibold">{positiveFirst ? "On" : "Off"}</span></p>
                    </div>
                  </div>

                  <div className="flex justify-between pt-2">
                    <button
                      onClick={() => setStep(1)}
                      className="text-sm text-muted-brown hover:text-deep-earth font-medium transition-colors"
                    >
                      Back
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => { resetAll(); setStep(0); }}
                        className="inline-flex items-center gap-1.5 text-sm text-muted-brown hover:text-accent-rose font-medium transition-colors"
                      >
                        <RotateCcw size={13} /> Reset
                      </button>
                      <button
                        onClick={handleClose}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-accent-sage to-accent-sky rounded-full px-5 py-2.5 hover:shadow-glow-sage transition-all"
                      >
                        <Check size={14} /> Save Profile
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ToggleRow({ label, desc, value, onChange }: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (b: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`w-full flex items-center justify-between rounded-xl border-2 p-3 transition-all text-left ${
        value ? "border-accent-sage/50 bg-pastel-sage/15" : "border-sand/40 bg-white/40"
      }`}
    >
      <div className="flex-1 min-w-0 pr-3">
        <p className="text-sm font-medium text-deep-earth">{label}</p>
        <p className="text-xs text-muted-brown mt-0.5">{desc}</p>
      </div>
      <div className={`flex-shrink-0 w-11 h-6 rounded-full transition-colors ${value ? "bg-accent-sage" : "bg-sand/50"}`}>
        <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${value ? "translate-x-5" : "translate-x-0.5"} mt-0.5`} />
      </div>
    </button>
  );
}
