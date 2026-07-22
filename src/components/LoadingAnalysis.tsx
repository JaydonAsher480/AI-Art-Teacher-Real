export default function LoadingAnalysis() {
  const steps = [
    "Examining composition and structure...",
    "Analyzing color relationships and values...",
    "Evaluating technique and medium...",
    "Identifying strengths and opportunities...",
    "Crafting personalized feedback...",
  ];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 gap-8">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-stone-100 border-t-amber-400 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-3 border-stone-100 border-b-amber-600 animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.8s", borderWidth: "3px" }} />
        </div>
      </div>

      <div className="text-center space-y-2">
        <p className="text-stone-800 font-semibold text-lg">Your Master Art Teacher is reviewing your work</p>
        <p className="text-stone-400 text-sm">This takes a moment — great feedback deserves careful consideration</p>
      </div>

      <div className="w-full max-w-sm space-y-2.5">
        {steps.map((step, i) => (
          <div
            key={step}
            className="flex items-center gap-3 text-sm text-stone-500"
            style={{
              animation: `fadeInSlide 0.5s ease-out ${i * 0.4}s both`,
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"
              style={{
                animation: `pulse 1.5s ease-in-out ${i * 0.4}s infinite`,
              }}
            />
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}
