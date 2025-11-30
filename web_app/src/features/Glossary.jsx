import React, { useEffect, useMemo, useState, useRef } from "react";
import { BookOpen, Film, Image as ImageIcon, Loader2, Search } from "lucide-react";
import { Header } from "../components/layout/Header";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80";

export const Glossary = () => {
  const [allTerms, setAllTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fetchedRef = useRef(false);

  // Fetch all terms once on mount
  useEffect(() => {
    // Prevent double fetch in StrictMode during initial mount
    if (fetchedRef.current) {
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    async function fetchTerms() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/v1/glossary`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch glossary");
        const data = await res.json();
        if (!isMounted) return;

        console.log('Fetched glossary data:', data.data.length, 'terms');
        fetchedRef.current = true;

        setAllTerms(data.data);
        // Select first term on initial load
        if (data.data.length > 0) {
          setSelectedTerm(data.data[0]);
        }
      } catch (err) {
        if (err.name === "AbortError") {
          console.log('Fetch aborted (likely due to StrictMode)');
          return;
        }
        console.error('Glossary fetch error:', err);
        setError(err.message || "Unable to load glossary");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchTerms();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  // Filter terms based on search (starts with)
  const filteredTerms = useMemo(() => {
    if (!search.trim()) {
      return allTerms; // Show all when search is empty
    }
    const searchLower = search.trim().toLowerCase();
    return allTerms.filter((term) =>
      term.term.toLowerCase().startsWith(searchLower)
    );
  }, [allTerms, search]);

  // Update selected term when filtered list changes
  useEffect(() => {
    if (filteredTerms.length > 0) {
      // If current selection is still in filtered list, keep it
      const stillInList = filteredTerms.find((term) => term._id === selectedTerm?._id);
      if (!stillInList) {
        setSelectedTerm(filteredTerms[0]); // Otherwise select first filtered term
      }
    } else {
      setSelectedTerm(null); // No terms in filtered list
    }
  }, [filteredTerms]);

  const placeholderDescription = useMemo(
    () => "Select any word from the list to view its details.",
    []
  );

  return (
    <div className="min-h-screen text-white relative z-10 px-6 md:px-12">
      <Header
        title="Glossary"
        subtitle="Scientific & Heritage Vocabulary"
        actions={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a word..."
              className="pl-10 pr-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]"
            />
          </div>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)] max-w-[1600px] mx-auto py-10">
        <div className="bg-[#0b1220]/70 border border-white/10 rounded-3xl p-5 flex flex-col gap-4 max-h-[calc(100vh-220px)]">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.5em] text-white/60">
            <BookOpen size={14} />
            Glossary Words
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {loading && (
              <div className="flex items-center justify-center py-8 text-white/70 gap-2">
                <Loader2 className="animate-spin" size={18} /> Loading terms...
              </div>
            )}
            {error && <p className="text-red-400 text-sm">{error}</p>}
            {!loading && !error && filteredTerms.length === 0 && (
              <p className="text-white/60 text-sm">No words found. Try another search.</p>
            )}
            {!loading &&
              filteredTerms.map((term) => (
                <button
                  key={term._id}
                  onClick={() => setSelectedTerm(term)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${selectedTerm?._id === term._id
                    ? "border-[#06B6D4]/60 bg-[#061226]"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                >
                  <h3 className="text-base font-semibold">{term.term}</h3>
                  <p className="text-xs text-white/60 mt-1 line-clamp-2">{term.meaning}</p>
                </button>
              ))}
          </div>
        </div>

        <div className="bg-[#080f1e]/70 border border-white/10 rounded-3xl p-6 shadow-xl min-h-[520px]">
          {selectedTerm ? (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.5em] text-[#06B6D4] font-semibold">
                  Term
                </p>
                <h2 className="text-4xl font-serif font-bold">{selectedTerm.term}</h2>
                <p className="text-white/70 mt-2 text-base">{selectedTerm.meaning}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/20">
                  <div className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.4em] text-white/50 border-b border-white/10">
                    <ImageIcon size={14} /> Picture
                  </div>
                  <img
                    src={selectedTerm.pictureUrl || DEFAULT_IMAGE}
                    alt={selectedTerm.term}
                    className="w-full h-56 object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/20">
                  <div className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.4em] text-white/50 border-b border-white/10">
                    <Film size={14} /> Video
                  </div>
                  {selectedTerm.videoUrl ? (
                    <video
                      src={selectedTerm.videoUrl}
                      controls
                      className="w-full h-56 bg-black object-cover"
                    />
                  ) : (
                    <div className="w-full h-56 flex items-center justify-center text-white/50 text-sm">
                      No video available
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-[11px] uppercase tracking-[0.4em] text-white/50 mb-2">
                  Description
                </p>
                <p className="text-white/80 leading-relaxed">
                  {selectedTerm.description || "No additional description provided."}
                </p>
              </div>

              {selectedTerm.objective && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="text-[11px] uppercase tracking-[0.4em] text-white/50 mb-2">
                    Objective
                  </p>
                  <p className="text-white/80 leading-relaxed">
                    {selectedTerm.objective}
                  </p>
                </div>
              )}

              {selectedTerm.formula && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="text-[11px] uppercase tracking-[0.4em] text-white/50 mb-2">
                    Formula
                  </p>
                  <p className="text-white/80 leading-relaxed font-mono text-lg">
                    {selectedTerm.formula}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-white/60">
              <BookOpen size={32} className="mb-4" />
              <p>{placeholderDescription}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


