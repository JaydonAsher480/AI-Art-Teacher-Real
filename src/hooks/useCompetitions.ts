import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { SkillLevel } from "@/lib/scoring";

export interface Competition {
  id: string;
  title: string;
  theme: string;
  description: string;
  rules: string[];
  token_prize: number;
  starts_at: string;
  ends_at: string;
  created_at: string;
}

export interface CompetitionSubmission {
  id: string;
  competition_id: string;
  portfolio_entry_id: string | null;
  title: string;
  artist_name: string;
  note: string;
  image_url: string;
  skill_level: SkillLevel;
  tokens_earned: number;
  medium: string;
  votes: number;
  created_at: string;
}

export function useCompetitions() {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [submissions, setSubmissions] = useState<CompetitionSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [compResult, subResult] = await Promise.all([
        supabase.from("competitions").select("*").order("ends_at", { ascending: true }),
        supabase.from("competition_submissions").select("*").order("votes", { ascending: false }),
      ]);
      if (compResult.error) throw compResult.error;
      if (subResult.error) throw subResult.error;
      setCompetitions((compResult.data as Competition[]) ?? []);
      setSubmissions((subResult.data as CompetitionSubmission[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load competitions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const submitToCompetition = useCallback(
    async (
      entry: {
        portfolioEntryId: string | null;
        title: string;
        artistName: string;
        note: string;
        imageUrl: string;
        skillLevel: SkillLevel;
        tokensEarned: number;
        medium: string;
      },
      competitionId: string
    ): Promise<CompetitionSubmission | null> => {
      try {
        const { data, error: insertError } = await supabase
          .from("competition_submissions")
          .insert({
            competition_id: competitionId,
            portfolio_entry_id: entry.portfolioEntryId,
            title: entry.title,
            artist_name: entry.artistName,
            note: entry.note,
            image_url: entry.imageUrl,
            skill_level: entry.skillLevel,
            tokens_earned: entry.tokensEarned,
            medium: entry.medium,
          })
          .select()
          .single();
        if (insertError) throw insertError;
        const newSub = data as CompetitionSubmission;
        setSubmissions((prev) => [newSub, ...prev]);
        return newSub;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to submit artwork");
        return null;
      }
    },
    []
  );

  const voteSubmission = useCallback(async (id: string): Promise<boolean> => {
    try {
      const current = submissions.find((s) => s.id === id);
      if (!current) return false;
      const { error: updateError } = await supabase
        .from("competition_submissions")
        .update({ votes: current.votes + 1 })
        .eq("id", id);
      if (updateError) throw updateError;
      setSubmissions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, votes: s.votes + 1 } : s))
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record vote");
      return false;
    }
  }, [submissions]);

  const deleteSubmission = useCallback(async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from("competition_submissions")
        .delete()
        .eq("id", id);
      if (deleteError) throw deleteError;
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove submission");
      return false;
    }
  }, []);

  return {
    competitions,
    submissions,
    loading,
    error,
    refetch: fetchAll,
    submitToCompetition,
    voteSubmission,
    deleteSubmission,
  };
}
