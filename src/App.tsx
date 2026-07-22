import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Palette, Sparkles, AlertCircle, RotateCcw, Coins, ShieldAlert, Award } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import LoadingAnalysis from "@/components/LoadingAnalysis";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import FollowupChat from "@/components/FollowupChat";
import TokenHud from "@/components/TokenHud";
import UnlockToast from "@/components/UnlockToast";
import Sticker, { STICKER_LAYOUTS } from "@/components/Stickers";
import { RewardProvider, useReward } from "@/context/RewardContext";

interface AnalysisState {
  loading: boolean;
  feedback: string | null;
  error: string | null;
  aiDetected: boolean;
  skillLevel: string | null;
  tokensAwarded: number;
}

const INITIAL_STATE: AnalysisState = {
  loading: false,
  feedback: null,
  error: null,
  aiDetected: false,
  skillLevel: null,
  tokensAwarded: 0,
};

const API_URL = import.meta.env.VITE_SUPABASE_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const SKILL_TOKEN_MAP: Record<string, number> = {
  beginner: 5,
  intermediate: 10,
  advanced: 15,
  master: 25,
};

function AppContent() {
  const { tokens, unlocks, addTokens } = useReward();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisState>(INITIAL_STATE);

  const handleImageSelected = useCallback((file: File) => {
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setAnalysis(INITIAL_STATE);
  }, []);

  const handleClear = useCallback(() => {
    setSelectedFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setAnalysis(INITIAL_STATE);
  }, [preview]);

  const handleAnalyze = useCallback(async () => {
    if (!selectedFile) return;

    setAnalysis({ ...INITIAL_STATE, loading: true });

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        try {
          const apiUrl = `${API_URL}/functions/v1/analyze-artwork`;
          const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
              "apikey": API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              imageBase64: base64,
              mimeType: selectedFile.type,
            }),
          });

          const data = await response.json().catch(() => null);

          if (!response.ok) {
            throw new Error(data?.error || `The analysis service returned an error (${response.status})`);
          }

          if (!data) {
            throw new Error("No response received from the AI");
          }

          if (data.aiDetected) {
            setAnalysis({
              loading: false,
              feedback: null,
              error: null,
              aiDetected: true,
              skillLevel: null,
              tokensAwarded: 0,
            });
            return;
          }

          if (!data.feedback) {
            throw new Error("No feedback received from the AI");
          }

          const skillLevel = (data.skillLevel || "intermediate").toLowerCase();
          const tokenAmount = SKILL_TOKEN_MAP[skillLevel] ?? 10;
          addTokens(tokenAmount, `Artwork analyzed — ${skillLevel} level`);

          setAnalysis({
            loading: false,
            feedback: data.feedback,
            error: null,
            aiDetected: false,
            skillLevel,
            tokensAwarded: tokenAmount,
          });
        } catch (err) {
          setAnalysis({
            ...INITIAL_STATE,
            loading: false,
            error: err instanceof Error ? err.message : "Failed to analyze artwork",
          });
        }
      };
      reader.onerror = () => {
        setAnalysis({
          ...INITIAL_STATE,
          loading: false,
          error: "Failed to read image file",
        });
      };
      reader.readAsDataURL(selectedFile);
    } catch (err) {
      setAnalysis({
        ...INITIAL_STATE,
        loading: false,
        error: err instanceof Error ? err.message : "An unexpected error occurred",
      });
    }
  }, [selectedFile, addTokens]);

  const handleReset = useCallback(() => {
    handleClear();
  }, [handleClear]);

  const hasResult = analysis.feedback !== null;
  const activeStickers = STICKER_LAYOUTS.filter((s) => unlocks.stickerPacks[s.pack]);
  const bgClass = unlocks.animatedBackground ? "bg-animated-gradient" : "bg-cream";

  return (
    <div className={`min-h-screen ${bgClass} text-deep-earth transition-all duration-700`}>
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.035] pointer-events-none" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(74 59 50) 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }} />

        <header className="relative border-b border-sand/50 backdrop-blur-md bg-cream/70 sticky top-0 z-30">
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pastel-amber to-accent-amber flex items-center justify-center shadow-sticker">
                <Palette size={20} className="text-white" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-deep-earth leading-tight">Atelier</h1>
                <p className="text-[11px] text-muted-brown -mt-0.5">Master Art Teacher</p>
              </div>
            </div>
            <TokenHud />
          </div>
        </header>

        <main className="relative max-w-5xl mx-auto px-6 py-12 sm:py-16">
          <section className="text-center mb-12 max-w-2xl mx-auto">
            <p className="text-accent-amber text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              AI-Powered Art Critique
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-deep-earth leading-tight mb-4">
              Share your art.<br />Receive master-level guidance.
            </h2>
            <p className="text-muted-brown leading-relaxed max-w-xl mx-auto">
              Upload a piece of your artwork and receive thoughtful, expert feedback inspired by the
              tradition of the great ateliers — celebrating your strengths and illuminating your next steps.
            </p>
          </section>

          <section className="max-w-2xl mx-auto">
            <UploadZone
              onImageSelected={handleImageSelected}
              preview={preview}
              onClear={handleClear}
              disabled={analysis.loading}
            />

            {selectedFile && !analysis.loading && !hasResult && !analysis.aiDetected && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex justify-center"
              >
                <button
                  onClick={handleAnalyze}
                  className="group inline-flex items-center gap-2.5 bg-deep-earth hover:bg-muted-brown text-cream font-semibold px-7 py-3.5 rounded-full shadow-card-soft hover:shadow-card-warm transition-all duration-200"
                >
                  <Sparkles size={18} className="text-accent-amber-light group-hover:rotate-12 transition-transform" />
                  Receive Feedback
                </button>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {analysis.loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-6 bg-white/70 backdrop-blur-sm rounded-3xl border border-sand/50 shadow-card-soft"
                >
                  <LoadingAnalysis />
                </motion.div>
              )}

              {analysis.error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 bg-pastel-blush/40 border border-accent-rose/30 rounded-2xl p-5 flex items-start gap-3"
                >
                  <AlertCircle size={20} className="text-accent-rose flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-accent-rose font-semibold text-sm">Couldn't complete the analysis</p>
                    <p className="text-deep-earth/70 text-sm mt-1">{analysis.error}</p>
                    <button
                      onClick={handleAnalyze}
                      className="mt-3 text-sm text-accent-rose font-medium underline underline-offset-2 hover:text-deep-earth transition-colors"
                    >
                      Try again
                    </button>
                  </div>
                </motion.div>
              )}

              {analysis.aiDetected && (
                <motion.div
                  key="aidetected"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 bg-pastel-lavender/30 border border-pastel-sky-dark/30 rounded-2xl p-6 flex flex-col items-center text-center gap-3"
                >
                  <ShieldAlert size={32} className="text-pastel-sky-dark" />
                  <p className="text-deep-earth font-semibold text-base">AI-Generated Art Detected</p>
                  <p className="text-muted-brown text-sm max-w-md leading-relaxed">
                    Our master teacher has examined this image and found indicators of AI generation —
                    such as illogical blending, non-sensical details, or signature blurring.
                    Atelier celebrates the human creative journey, so we reserve feedback and token
                    rewards for original, human-made artwork. Please share your own art!
                  </p>
                  <button
                    onClick={handleReset}
                    className="mt-2 inline-flex items-center gap-2 bg-pastel-sky-dark hover:bg-pastel-sky-dark/90 text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
                  >
                    <RotateCcw size={14} />
                    Upload different artwork
                  </button>
                </motion.div>
              )}

              {hasResult && analysis.feedback && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6"
                >
                  {/* Feedback card with stickers */}
                  <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl border border-sand/50 shadow-card-warm overflow-visible">
                    {activeStickers.map((spec) => (
                      <Sticker key={spec.id} spec={spec} />
                    ))}

                    <div className="bg-gradient-to-r from-pastel-amber/20 via-cream to-pastel-blush/20 px-6 sm:px-8 py-4 border-b border-sand/50 flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-pastel-amber/40 flex items-center justify-center">
                          <Palette size={16} className="text-accent-amber" />
                        </div>
                        <p className="font-display text-deep-earth font-semibold">Master Teacher's Critique</p>
                      </div>
                      <button
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 text-sm text-muted-brown hover:text-deep-earth transition-colors"
                      >
                        <RotateCcw size={14} />
                        <span className="hidden sm:inline">New critique</span>
                      </button>
                    </div>

                    <div className="px-6 sm:px-8 py-6 max-h-[500px] overflow-y-auto scroll-warm relative z-10">
                      <MarkdownRenderer content={analysis.feedback} />
                    </div>

                    {/* Skill level + tokens awarded badge */}
                    {analysis.skillLevel && (
                      <div className="px-6 sm:px-8 py-4 border-t border-sand/50 bg-gradient-to-r from-pastel-sage/15 to-pastel-amber/15 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-2">
                          <Award size={16} className="text-pastel-sage-dark" />
                          <span className="text-sm text-deep-earth">
                            Skill level: <span className="font-semibold capitalize">{analysis.skillLevel}</span>
                          </span>
                        </div>
                        <motion.div
                          initial={{ scale: 0, rotate: -10 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 }}
                          className="flex items-center gap-1.5 bg-pastel-amber/30 border border-accent-amber/30 rounded-full px-3 py-1.5"
                        >
                          <Coins size={14} className="text-accent-amber" />
                          <span className="text-xs font-bold text-accent-amber">+{analysis.tokensAwarded} tokens earned</span>
                        </motion.div>
                      </div>
                    )}
                  </div>

                  {/* Follow-up chat */}
                  <FollowupChat
                    artworkContext={analysis.feedback}
                    onTokensEarned={addTokens}
                    apiBase={API_URL}
                    apiKey={API_KEY}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </main>

        <footer className="relative border-t border-sand/50 mt-8">
          <div className="max-w-5xl mx-auto px-6 py-6 text-center">
            <p className="text-warm-taupe text-xs">
              Atelier · AI Master Art Teacher · Feedback is educational guidance, not a judgment of worth.
            </p>
            <p className="text-warm-taupe/70 text-[10px] mt-1">
              {unlocks.stickerPacks.cosmic
                ? "All sticker packs unlocked — thank you for your dedication to your craft."
                : `Total tokens earned: ${tokens} · Keep creating to unlock more!`}
            </p>
          </div>
        </footer>
      </div>

      <UnlockToast />
    </div>
  );
}

export default function App() {
  return (
    <RewardProvider>
      <AppContent />
    </RewardProvider>
  );
}
