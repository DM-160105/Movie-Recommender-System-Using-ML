import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Heart, X, Loader2, Film, ArrowRight } from "lucide-react";

const API_URL = "http://localhost:8000";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [allMovies, setAllMovies] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Fetch all movie titles on mount
  useEffect(() => {
    fetch(`${API_URL}/movies`)
      .then((r) => r.json())
      .then((data) => setAllMovies(data.movies || []))
      .catch((e) => console.error("Failed to load movies:", e));
  }, []);

  // Filter movies based on query
  useEffect(() => {
    if (query.length < 2) {
      setFiltered([]);
      setShowDropdown(false);
      return;
    }
    const lower = query.toLowerCase();
    const matches = allMovies
      .filter((m) => m.toLowerCase().includes(lower))
      .slice(0, 8);
    setFiltered(matches);
    setShowDropdown(matches.length > 0);
  }, [query, allMovies]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        !inputRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectMovie = async (title) => {
    setQuery(title);
    setShowDropdown(false);
    setSelectedMovie(title);
    setLoadingRecs(true);

    try {
      const res = await fetch(
        `${API_URL}/recommend?title=${encodeURIComponent(title)}`,
      );
      const data = await res.json();
      setRecommendations(data.recommendations || []);
    } catch (e) {
      console.error("Failed to get recommendations:", e);
      setRecommendations([]);
    } finally {
      setLoadingRecs(false);
    }
  };

  const clearSelection = () => {
    setQuery("");
    setSelectedMovie(null);
    setRecommendations([]);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-[85vh] px-6 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-black mb-3">
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Explore
            </span>{" "}
            Movies
          </h1>
          <p className="text-slate-400 text-lg max-w-md mx-auto">
            Search for any movie and discover similar titles you'll enjoy.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl mx-auto mb-16 relative"
        >
          <div className="relative">
            <Search
              size={20}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a movie..."
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-full pl-14 pr-12 py-4 text-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400/30 transition-all"
            />
            {query && (
              <button
                onClick={clearSelection}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Dropdown */}
          <AnimatePresence>
            {showDropdown && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-xl border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl shadow-black/40 z-20"
              >
                {filtered.map((title) => (
                  <button
                    key={title}
                    onClick={() => selectMovie(title)}
                    className="w-full text-left px-5 py-3.5 text-sm text-slate-200 hover:bg-white/[0.06] transition-colors flex items-center gap-3 border-b border-white/[0.03] last:border-0"
                  >
                    <Film size={14} className="text-slate-500 flex-shrink-0" />
                    <span className="truncate">{title}</span>
                    <ArrowRight
                      size={14}
                      className="text-slate-600 ml-auto flex-shrink-0"
                    />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Loading */}
        {loadingRecs && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 size={36} className="text-emerald-400 animate-spin" />
            <p className="text-slate-400 animate-pulse">
              Finding similar movies...
            </p>
          </div>
        )}

        {/* Recommendations */}
        <AnimatePresence>
          {!loadingRecs && recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center mb-8">
                <p className="text-slate-500 text-sm uppercase tracking-wider mb-1">
                  Because you liked
                </p>
                <h2 className="text-2xl md:text-3xl font-bold">
                  {selectedMovie}
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {recommendations.map((movie, i) => (
                  <motion.div
                    key={movie.title}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => selectMovie(movie.title)}
                    className="group cursor-pointer"
                  >
                    <div className="aspect-[2/3] rounded-2xl overflow-hidden shadow-lg mb-3 relative bg-slate-800 ring-1 ring-white/[0.06]">
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <h3 className="font-bold text-sm truncate group-hover:text-emerald-400 transition-colors">
                      {movie.title}
                    </h3>
                    <div className="flex items-center justify-between text-slate-500 text-xs mt-1">
                      <span>{movie.year}</span>
                      <div className="flex items-center gap-1 text-amber-400">
                        <Heart size={10} fill="currentColor" />
                        {movie.rating?.toFixed(1)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!loadingRecs && !selectedMovie && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-16"
          >
            <div className="text-6xl mb-4 opacity-30">🔍</div>
            <p className="text-slate-500 text-lg">
              Start typing a movie title to discover similar films
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
