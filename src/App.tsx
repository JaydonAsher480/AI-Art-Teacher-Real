import { useState, useCallback } from "react";
import { Palette, Sparkles, AlertCircle, RotateCcw } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import LoadingAnalysis from "@/components/LoadingAnalysis";
import MarkdownRenderer from "@/components/MarkdownRenderer";

interface AnalysisState {
  loading: boolean;
  feedback: string | null;
  error: string | null;
}

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisState>({
    loading: false,
    feedback: null,
    error: null,
  });

  const handleImageSelected = useCallback((file: File) => {
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setAnalysis({ loading: false, feedback: null, error: null });
  }, []);

  const handleClear = useCallback(() => {
    setSelectedFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setAnalysis({ loading: false, feedback: null, error: null });
  }, [preview]);

  const handleAnalyze = useCallback(async () => {
    if (!selectedFile) return;

    setAnalysis({ loading: true, feedback: null, error: null });

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        try {
          const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-artwork`;
          const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
              "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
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

          if (!data || !data.feedback) {
            throw new Error("No feedback received from the AI");
          }
          setAnalysis({ loading: false, feedback: data.feedback, error: null });
        } catch (err) {
          setAnalysis({
            loading: false, feedback: null, error: err instanceof Error ? err.message : "Failed to analyze artwork" });
        }
      };
      reader.onerror = () => {
        setAnalysis({
          loading: false,
          feedback: null,
          error: "Failed to read image file",
        });
      };
      reader.readAsDataURL(selectedFile);
    } catch (err) {
      setAnalysis({
        loading: false,
        feedback: null,
        error: err instanceof Error ? err.message : "An unexpected error occurred",
      });
    }
  }, [selectedFile]);

  const handleReset = useCallback(() => {
    handleClear();
  }, [handleClear]);

  const hasResult = analysis.feedback !== null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(120 113 108) 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }} />

        <header className="relative border-b border-stone-200/70 backdrop-blur-sm bg-stone-50/80 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 flex items-center justify-center shadow-sm">
                <Palette size={20} className="text-white" />
              </div>
              <div>
                <h1 className="font-serif text-lg font-bold text-stone-800 leading-tight">Atelier</h1>
                <p className="text-[11px] text-stone-500 -mt-0.5">Master Art Teacher</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-stone-400">
              <Sparkles size={14} className="text-amber-500" />
              <span className="italic">Guiding artists toward mastery</span>
            </div>
          </div>
        </header>

        <main className="relative max-w-5xl mx-auto px-6 py-12 sm:py-16">
          <section className="text-center mb-12 max-w-2xl mx-auto">
            <p className="text-amber-600 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              AI-Powered Art Critique
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 leading-tight mb-4">
              Share your art.<br />Receive master-level guidance.
            </h2>
            <p className="text-stone-500 leading-relaxed max-w-xl mx-auto">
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

            {selectedFile && !analysis.loading && !hasResult && (
              <div className="mt-5 flex justify-center">
                <button
                  onClick={handleAnalyze}
                  className="group inline-flex items-center gap-2.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Sparkles size={18} className="text-amber-400 group-hover:rotate-12 transition-transform" />
                  Receive Feedback
                </button>
              </div>
            )}

            {analysis.loading && (
              <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm">
                <LoadingAnalysis />
              </div>
            )}

            {analysis.error && (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
                <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-800 font-semibold text-sm">Couldn't complete the analysis</p>
                  <p className="text-red-600 text-sm mt-1">{analysis.error}</p>
                  <button
                    onClick={handleAnalyze}
                    className="mt-3 text-sm text-red-700 font-medium underline underline-offset-2 hover:text-red-900"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}

            {hasResult && analysis.feedback && (
              <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-amber-50 via-stone-50 to-amber-50/50 px-6 sm:px-8 py-4 border-b border-stone-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                      <Palette size={16} className="text-amber-700" />
                    </div>
                    <p className="font-serif text-stone-800 font-semibold">Master Teacher's Critique</p>
                  </div>
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800 transition-colors"
                  >
                    <RotateCcw size={14} />
                    <span className="hidden sm:inline">New critique</span>
                  </button>
                </div>
                <div className="px-6 sm:px-8 py-6 max-h-[600px] overflow-y-auto">
                  <MarkdownRenderer content={analysis.feedback} />
                </div>
              </div>
            )}
          </section>
        </main>

        <footer className="relative border-t border-stone-200/70 mt-8">
          <div className="max-w-5xl mx-auto px-6 py-6 text-center">
            <p className="text-stone-400 text-xs">
              Atelier · AI Master Art Teacher · Feedback is educational guidance, not a judgment of worth.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
