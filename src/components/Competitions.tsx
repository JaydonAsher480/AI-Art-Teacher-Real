import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy, Swords, Clock, Coins, X, Vote, Crown, Flame, ImagePlus,
  CalendarDays, Users, Sparkles, CheckCircle2, ListChecks, Medal,
} from "lucide-react";
import type { Competition, CompetitionSubmission } from "@/hooks/useCompetitions";
import { SKILL_LABELS, type SkillLevel } from "@/lib/scoring";

const SKILL_COLORS: Record<SkillLevel, string> = {
  beginner: "from-accent-sage to-pastel-sage-dark",
  intermediate: "from-accent-sky to-pastel-sky-dark",
  advanced: "from-accent-amber to-accent-amber-light",
  professional: "from-accent-coral to-accent-peach",
  master: "from-accent-rose to-accent-rose-light",
};

export interface SubmitRequest {
  competitionId: string;
  portfolioEntryId: string | null;
}

interface CompetitionsProps {
  competitions: Competition[];
  submissions: CompetitionSubmission[];
  portfolio: { id: string; image_url: string; skill_level: SkillLevel; tokens_earned: number; medium: string }[];
  loading: boolean;
  error: string | null;
  onSubmit: (req: SubmitRequest, meta: { title: string; artistName: string; note: string }) => Promise<boolean>;
  onVote: (submissionId: string) => void;
  votedIds: string[];
  onDeleteSubmission: (id: string) => void;
}

function timeLeft(endsAt: string): string {
  const ms = new Date(endsAt).getTime() - Date.now();
  if (ms <= 0) return "Closed";
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  if (days > 0) return `${days}d ${hours}h left`;
  const mins = Math.floor((ms % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

interface SubmitModalState {
  competition: Competition;
}

function SubmitModal({
  state,
  portfolio,
  onClose,
  onSubmit,
}: {
  state: SubmitModalState;
  portfolio: CompetitionsProps["portfolio"];
  onClose: () => void;
  onSubmit: CompetitionsProps["onSubmit"];
}) {
  const [entryId, setEntryId] = useState<string | null>(portfolio[0]?.id ?? null);
  const [title, setTitle] = useState("");
  const [artistName, setArtistName] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const valid = title.trim().length > 0 && entryId !== null && !submitting;

  const handleSubmit = async () => {
    if (!valid || entryId === null) return;
    setSubmitting(true);
    setError(null);
    const ok = await onSubmit(
      { competitionId: state.competition.id, portfolioEntryId: entryId },
      { title: title.trim(), artistName: artistName.trim() || "Anonymous Artist", note: note.trim() }
    );
    setSubmitting(false);
    if (ok) {
      setDone(true);
      setTimeout(onClose, 1600);
    } else {
      setError("Something went wrong. Please try again.");
    }
  };

  const selected = portfolio.find((p) => p.id === entryId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-deep-earth/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream rounded-3xl shadow-card-warm max-w-lg w-full max-h-[90vh] overflow-y-auto scroll-warm"
      >
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-amber-deep flex items-center gap-1.5">
                <Swords size={12} />
                Enter Competition
              </p>
              <h3 className="font-display text-xl font-bold text-deep-earth mt-1">{state.competition.title}</h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-sand/40 hover:bg-sand/60 flex items-center justify-center transition-colors flex-shrink-0"
            >
              <X size={16} className="text-deep-earth" />
            </button>
          </div>

          {done ? (
            <div className="flex flex-col items-center text-center py-8 gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-sage to-accent-sky flex items-center justify-center shadow-glow-sage">
                <CheckCircle2 size={26} className="text-white" />
              </div>
              <p className="font-display text-deep-earth font-semibold">Your artwork is in the running!</p>
              <p className="text-muted-brown text-sm">Friends of the gallery can now vote for your piece.</p>
            </div>
          ) : portfolio.length === 0 ? (
            <div className="flex flex-col items-center text-center py-6 gap-3">
              <div className="w-12 h-12 rounded-2xl bg-pastel-amber/50 flex items-center justify-center">
                <ImagePlus size={22} className="text-accent-amber-deep" />
              </div>
              <p className="text-deep-earth font-semibold text-sm">No artworks yet</p>
              <p className="text-muted-brown text-sm max-w-xs">
                Upload artwork in the Studio and receive feedback first — then you can enter any piece from your gallery into a competition.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-semibold text-deep-earth block mb-1.5">Choose artwork from your gallery</label>
                <div className="grid grid-cols-4 gap-2">
                  {portfolio.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setEntryId(p.id)}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                        entryId === p.id
                          ? "border-accent-amber shadow-glow-amber"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={p.image_url} alt="Artwork option" className="aspect-square w-full object-cover" />
                      {entryId === p.id && (
                        <div className="absolute inset-0 flex items-center justify-center bg-deep-earth/30">
                          <CheckCircle2 size={20} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-deep-earth block mb-1.5">Artwork title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Morning Light on the Balcony"
                  className="w-full rounded-xl border border-sand/60 bg-white/80 px-3.5 py-2.5 text-sm text-deep-earth placeholder:text-muted-brown/50 focus:outline-none focus:ring-2 focus:ring-accent-amber/40"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-deep-earth block mb-1.5">Your name (optional)</label>
                <input
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  placeholder="Anonymous Artist"
                  className="w-full rounded-xl border border-sand/60 bg-white/80 px-3.5 py-2.5 text-sm text-deep-earth placeholder:text-muted-brown/50 focus:outline-none focus:ring-2 focus:ring-accent-amber/40"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-deep-earth block mb-1.5">Artist note (optional)</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="A few words about your piece..."
                  rows={3}
                  className="w-full rounded-xl border border-sand/60 bg-white/80 px-3.5 py-2.5 text-sm text-deep-earth placeholder:text-muted-brown/50 focus:outline-none focus:ring-2 focus:ring-accent-amber/40 resize-none"
                />
              </div>

              {selected && (
                <div className="flex items-center gap-2 text-xs text-muted-brown bg-white/60 rounded-full px-3 py-2 w-fit">
                  <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${SKILL_COLORS[selected.skill_level]}`}>
                    {SKILL_LABELS[selected.skill_level]}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-accent-amber-deep">
                    <Coins size={11} />
                    +{selected.tokens_earned} tokens
                  </span>
                </div>
              )}

              {error && <p className="text-xs text-accent-rose font-medium">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={!valid}
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-accent-amber via-accent-coral to-accent-rose text-white font-semibold px-6 py-3 rounded-full shadow-card-color hover:shadow-glow-amber transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? "Submitting..." : "Submit to Competition"}
                {!submitting && <Swords size={16} />}
              </button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Competitions({
  competitions,
  submissions,
  portfolio,
  loading,
  error,
  onSubmit,
  onVote,
  votedIds,
  onDeleteSubmission,
}: CompetitionsProps) {
  const [submitFor, setSubmitFor] = useState<Competition | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 rounded-full border-3 border-accent-amber/30 border-t-accent-amber"
        />
        <p className="text-muted-brown text-sm">Loading competitions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
        <div className="w-12 h-12 rounded-2xl bg-pastel-rose/40 flex items-center justify-center">
          <X size={24} className="text-accent-rose" />
        </div>
        <p className="text-deep-earth font-semibold">Couldn't load competitions</p>
        <p className="text-muted-brown text-sm max-w-sm">{error}</p>
      </div>
    );
  }

  const now = Date.now();
  const active = competitions.filter((c) => new Date(c.ends_at).getTime() > now);
  const past = competitions.filter((c) => new Date(c.ends_at).getTime() <= now);

  return (
    <div className="space-y-8">
      {competitions.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-pastel-amber to-pastel-coral flex items-center justify-center shadow-card-soft">
            <Trophy size={28} className="text-accent-amber-deep" />
          </div>
          <div>
            <p className="font-display text-deep-earth font-semibold text-lg">No competitions right now</p>
            <p className="text-muted-brown text-sm mt-1 max-w-sm">
              Check back soon — new themed challenges are announced regularly.
            </p>
          </div>
        </div>
      )}

      {active.map((comp, i) => {
        const subs = submissions.filter((s) => s.competition_id === comp.id);
        const isOpen = expanded === comp.id;
        return (
          <motion.article
            key={comp.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-white/85 backdrop-blur-sm rounded-3xl border border-accent-amber/20 shadow-card-soft overflow-hidden"
          >
            <div className="bg-gradient-to-r from-pastel-amber/40 via-pastel-coral/20 to-pastel-blush/30 px-6 sm:px-8 py-5 border-b border-accent-amber/20 flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent-amber to-accent-coral flex items-center justify-center shadow-sticker flex-shrink-0">
                  <Trophy size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-deep-earth leading-tight">{comp.title}</h3>
                  <p className="text-accent-amber-deep text-xs font-semibold uppercase tracking-[0.12em] mt-0.5 flex items-center gap-1.5">
                    <Sparkles size={11} />
                    {comp.theme}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-accent-amber/10 border border-accent-amber/25 rounded-full px-3 py-1.5">
                  <Coins size={13} className="text-accent-amber-deep" />
                  <span className="text-xs font-bold text-accent-amber-deep">{comp.token_prize} prize</span>
                </div>
                <div className="flex items-center gap-1.5 bg-accent-rose/10 border border-accent-rose/25 rounded-full px-3 py-1.5">
                  <Clock size={13} className="text-accent-rose" />
                  <span className="text-xs font-bold text-accent-rose">{timeLeft(comp.ends_at)}</span>
                </div>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-5 space-y-4">
              <p className="text-sm text-deep-earth/85 leading-relaxed">{comp.description}</p>

              <div className="bg-white/60 rounded-2xl border border-sand/40 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-brown mb-2 flex items-center gap-1.5">
                  <ListChecks size={12} />
                  How it works
                </p>
                <ul className="space-y-1.5">
                  {(comp.rules ?? []).map((rule, j) => (
                    <li key={j} className="flex items-start gap-2 text-xs text-deep-earth/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-amber mt-1.5 flex-shrink-0" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-muted-brown">
                  <span className="flex items-center gap-1.5">
                    <Users size={12} />
                    {subs.length} {subs.length === 1 ? "entry" : "entries"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={12} />
                    Ends {new Date(comp.ends_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
                <button
                  onClick={() => setSubmitFor(comp)}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-accent-amber via-accent-coral to-accent-rose text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-card-color hover:shadow-glow-amber transition-all"
                >
                  <Swords size={15} />
                  Enter this competition
                </button>
              </div>

              {subs.length > 0 && (
                <div>
                  <button
                    onClick={() => setExpanded(isOpen ? null : comp.id)}
                    className="text-xs font-semibold text-accent-sage flex items-center gap-1.5 hover:text-deep-earth transition-colors"
                  >
                    <Medal size={13} />
                    {isOpen ? "Hide" : "View"} the entries ({subs.length})
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                          {subs.map((sub, j) => (
                            <motion.div
                              key={sub.id}
                              initial={{ opacity: 0, scale: 0.97 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: j * 0.05 }}
                              className="rounded-2xl border border-sand/40 bg-cream shadow-card-soft overflow-hidden group"
                            >
                              <div className="relative aspect-square overflow-hidden bg-sand/20">
                                <img
                                  src={sub.image_url}
                                  alt={sub.title}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  loading="lazy"
                                />
                                {j === 0 && sub.votes > 0 && (
                                  <div className="absolute top-2 left-2 flex items-center gap-1 bg-gradient-to-r from-accent-amber to-accent-coral text-white rounded-full px-2.5 py-1 shadow-sticker">
                                    <Crown size={11} />
                                    <span className="text-[10px] font-bold">Leading</span>
                                  </div>
                                )}
                                <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 shadow-card-soft">
                                  <Flame size={11} className="text-accent-coral" />
                                  <span className="text-[11px] font-bold text-deep-earth tabular-nums">{sub.votes}</span>
                                </div>
                              </div>
                              <div className="p-3 space-y-1.5">
                                <p className="font-display text-sm font-semibold text-deep-earth truncate">{sub.title}</p>
                                <p className="text-[11px] text-muted-brown">by {sub.artist_name}</p>
                                {sub.note && (
                                  <p className="text-[11px] text-deep-earth/70 italic leading-relaxed line-clamp-2">{sub.note}</p>
                                )}
                                <div className="flex items-center justify-between pt-1">
                                  <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${SKILL_COLORS[sub.skill_level]}`}>
                                    {SKILL_LABELS[sub.skill_level]}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => onVote(sub.id)}
                                      disabled={votedIds.includes(sub.id)}
                                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                                        votedIds.includes(sub.id)
                                          ? "bg-accent-sage/20 text-accent-sage cursor-default"
                                          : "bg-accent-sage text-white hover:shadow-glow-sage"
                                      }`}
                                    >
                                      <Vote size={11} />
                                      {votedIds.includes(sub.id) ? "Voted" : "Vote"}
                                    </button>
                                    <button
                                      onClick={() => onDeleteSubmission(sub.id)}
                                      className="text-[10px] text-warm-taupe hover:text-accent-rose transition-colors"
                                      title="Remove submission"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.article>
        );
      })}

      {past.length > 0 && (
        <div>
          <h3 className="font-display text-deep-earth font-semibold text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
            <Clock size={14} className="text-muted-brown" />
            Past challenges
          </h3>
          <div className="space-y-2">
            {past.map((comp) => (
              <div
                key={comp.id}
                className="flex items-center justify-between gap-3 bg-white/50 border border-sand/40 rounded-2xl px-4 py-3 opacity-75"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Trophy size={15} className="text-muted-brown flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-deep-earth truncate">{comp.title}</p>
                    <p className="text-[11px] text-muted-brown truncate">{comp.theme}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-muted-brown flex-shrink-0">Closed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence>
        {submitFor && (
          <SubmitModal
            state={{ competition: submitFor }}
            portfolio={portfolio}
            onClose={() => setSubmitFor(null)}
            onSubmit={onSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
