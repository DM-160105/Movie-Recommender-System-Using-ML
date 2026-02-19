import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useIsMobile from "./hooks/useIsMobile";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  Heart,
  Check,
  Film,
  Music,
  Tv,
  Search,
  Sparkles,
} from "lucide-react";
import logo from "./assets/logo.png";

const API_URL = "http://localhost:8000";

const INDUSTRIES = [
  {
    id: "Hollywood",
    name: "Hollywood",
    icon: Film,
    color: "from-cyan-400 via-blue-500 to-indigo-600",
    emoji: "🎬",
  },
  {
    id: "Bollywood",
    name: "Bollywood",
    icon: Music,
    color: "from-amber-400 via-orange-500 to-red-600",
    emoji: "💃",
  },
  {
    id: "Anime",
    name: "Anime",
    icon: Tv,
    color: "from-pink-400 via-purple-500 to-violet-600",
    emoji: "⛩️",
  },
];

const GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
  "War",
  "Western",
];

const pageVariants = {
  initial: { opacity: 0, y: 30 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -30 },
};

export default function Wizard() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    industries: [],
    likes: [],
    dislikes: [],
    selectedMovies: [],
  });
  const [candidates, setCandidates] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

  const toggleSelection = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((i) => i !== value)
        : [...prev[field], value],
    }));
  };

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/onboarding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          age: parseInt(formData.age) || 0,
          gender: formData.gender,
          industries: formData.industries,
          likes: formData.likes,
          dislikes: formData.dislikes,
        }),
      });
      const data = await res.json();
      setCandidates(data.candidates || []);
      nextStep();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchFinalRecommendations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/recommend_selection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selected_movies: formData.selectedMovies }),
      });
      const data = await res.json();
      setRecommendations(data.recommendations || []);
      nextStep();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // ───────────────────────────────────────────────── render helpers (inline JSX)
  const renderWelcome = () => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="text-6xl mb-6"
      >
        <img
          style={{ width: "160px", height: "140px", scale: 2 }}
          src={logo}
          alt=""
        />
      </motion.div>
      <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tight">
        <Search
          size={isMobile ? 45 : 100}
          className={
            isMobile
              ? "inline-flex pr-1 text-green-400"
              : "inline-flex pr-5 pb-5 text-green-400"
          }
        />
        {isMobile ? (
          <span className="bg-gradient-to-r text-4xl from-green-400 to-cyan-400 bg-clip-text text-transparent">
            Find Movies
          </span>
        ) : (
          <span className="bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
            Find Your Movies
          </span>
        )}
      </h1>
      <p className="text-slate-400 text-xl max-w-md mb-12">
        Tell us a bit about yourself and we'll find your perfect movies.
      </p>

      <div className="w-full max-w-sm space-y-4">
        <input
          type="text"
          placeholder="What's your name?"
          className="w-full bg-slate-800/80 border border-slate-700 rounded-4xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-800 placeholder-slate-500 transition-all"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Age"
            className="bg-slate-800/80 border border-slate-700 rounded-4xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-800 placeholder-slate-500"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          />
          <select
            className="bg-slate-800/80 border border-slate-700 rounded-4xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-800 text-slate-500"
            style={{
              appearance: "none",
              WebkitAppearance: "none",
              "-webkit-appearance": "none",
            }}
            value={formData.gender}
            onChange={(e) =>
              setFormData({ ...formData, gender: e.target.value })
            }
          >
            <option value="">Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={nextStep}
        disabled={!formData.name}
        className="mt-10 px-10 py-4 bg-gradient-to-r from-green-400 to-cyan-500 text-black font-bold text-lg rounded-full disabled:opacity-40 disabled:cursor-not-allowed shadow-xl shadow-green-500/30 flex items-center gap-2"
      >
        Get Started <ChevronRight />
      </motion.button>
    </div>
  );

  const renderIndustry = () => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <h2 className="text-4xl md:text-5xl font-black mb-4">
        Choose Your{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
          Universe
        </span>
      </h2>
      <p className="text-slate-400 text-lg mb-12">
        Which film industries speak to you?
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {INDUSTRIES.map((ind) => (
          <motion.div
            key={ind.id}
            whileHover={{ scale: 1.03, y: -5 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => toggleSelection("industries", ind.id)}
            className={`relative cursor-pointer rounded-3xl p-8 aspect-square flex flex-col items-center justify-center gap-4 border-2 transition-all duration-300 overflow-hidden ${
              formData.industries.includes(ind.id)
                ? "border-white shadow-2xl shadow-white/10"
                : "border-slate-700/50 opacity-60 hover:opacity-100"
            }`}
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${ind.color} opacity-30`}
            />
            <span className="text-6xl relative z-10">{ind.emoji}</span>
            <span className="text-2xl font-bold relative z-10">{ind.name}</span>
            {formData.industries.includes(ind.id) && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-4 right-4 bg-white text-black p-1 rounded-full"
              >
                <Check size={18} />
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={nextStep}
        disabled={formData.industries.length === 0}
        className="mt-12 px-10 py-4 bg-white text-black font-bold text-lg rounded-full disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
      >
        Next <ChevronRight />
      </motion.button>
    </div>
  );

  const renderPreference = (type) => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <h2 className="text-4xl md:text-5xl font-black mb-2">
        {type === "likes" ? (
          <>
            <span className="text-green-400">Genres You Love</span> 💚
          </>
        ) : (
          <>
            <span className="text-red-400">Genres to Skip</span> 🚫
          </>
        )}
      </h2>
      <p className="text-slate-400 text-lg mb-10">
        Select as many as you like.
      </p>

      <div className="flex flex-wrap justify-center gap-3 max-w-4xl">
        {GENRES.map((genre) => {
          const isSelected = formData[type].includes(genre);
          const baseStyle =
            "px-5 py-2.5 rounded-full text-sm font-semibold border transition-all duration-200 cursor-pointer";
          const selectedStyle =
            type === "likes"
              ? "bg-green-500/20 border-green-500 text-green-300 ring-2 ring-green-500/30"
              : "bg-red-500/20 border-red-500 text-red-300 ring-2 ring-red-500/30";
          const unselectedStyle =
            "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500";

          return (
            <motion.button
              key={genre}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleSelection(type, genre)}
              className={`${baseStyle} ${isSelected ? selectedStyle : unselectedStyle}`}
            >
              {genre}
            </motion.button>
          );
        })}
      </div>

      <div className="flex gap-4 mt-12">
        <button
          onClick={prevStep}
          className="px-6 py-3 rounded-full border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
        >
          Back
        </button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={type === "likes" ? nextStep : fetchCandidates}
          className="px-10 py-3 bg-white text-black font-bold rounded-full flex items-center gap-2"
        >
          {type === "likes" ? "Next" : "Find My Movies"} <Sparkles size={18} />
        </motion.button>
      </div>
    </div>
  );

  const renderSelection = () => (
    <div className="px-4 py-8">
      <div className="text-center mb-10">
        <h2 className="text-4xl md:text-5xl font-black mb-2">
          Pick <span className="text-purple-400">3 Favorites</span>
        </h2>
        <p className="text-slate-400 text-lg">
          Choose movies you'd watch right now.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-7xl mx-auto">
        {candidates.map((movie) => {
          const isSelected = formData.selectedMovies.includes(movie.title);
          return (
            <motion.div
              key={movie.title}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (isSelected || formData.selectedMovies.length < 3)
                  toggleSelection("selectedMovies", movie.title);
              }}
              className={`relative cursor-pointer rounded-xl overflow-hidden shadow-lg transition-all ${isSelected ? "ring-4 ring-purple-500" : "hover:shadow-2xl"}`}
            >
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full aspect-[2/3] object-cover"
              />
              <div
                className={`absolute inset-0 bg-black/60 flex items-end p-3 opacity-0 hover:opacity-100 transition-opacity`}
              >
                <span className="text-sm font-bold line-clamp-2">
                  {movie.title}
                </span>
              </div>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 bg-purple-500 p-1.5 rounded-full shadow-lg"
                >
                  <Check size={14} />
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="flex justify-center mt-12">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchFinalRecommendations}
          disabled={formData.selectedMovies.length < 1}
          className="px-10 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg rounded-full disabled:opacity-40 shadow-xl shadow-purple-500/30 flex items-center gap-2"
        >
          <Check /> Show My Recommendations
        </motion.button>
      </div>
    </div>
  );

  const renderResults = () => (
    <div className="px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h2 className="text-5xl font-black mb-2">
          Your{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500">
            Perfect Picks
          </span>
        </h2>
        <p className="text-slate-400 text-lg">
          Curated just for {formData.name} ✨
        </p>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
        {recommendations.map((movie, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="group"
          >
            <div className="aspect-[2/3] rounded-2xl overflow-hidden shadow-xl mb-3 relative bg-slate-800">
              <img
                src={movie.poster}
                alt={movie.title}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <h3 className="font-bold text-md truncate">{movie.title}</h3>
            <div className="flex items-center justify-between text-slate-500 text-sm mt-0.5">
              <span>{movie.year}</span>
              <div className="flex items-center gap-1 text-amber-400">
                <Heart size={12} fill="currentColor" />
                {movie.rating?.toFixed(1)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-16">
        <button
          onClick={() => navigate("/")}
          className="text-slate-500 hover:text-white underline text-sm"
        >
          Back to Home
        </button>
      </div>
    </div>
  );

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        className="w-16 h-16 border-4 border-slate-700 border-t-green-400 rounded-full"
      />
      <p className="text-slate-400 text-lg animate-pulse">
        Analyzing your taste...
      </p>
    </div>
  );

  return (
    <div className="text-white overflow-x-hidden">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-green-500/10 to-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Progress Bar */}
        {step <= 6 && (
          <div className="fixed top-0 left-0 right-0 h-1.5 bg-slate-800 z-50">
            <motion.div
              className="h-full bg-gradient-to-r from-green-400 to-cyan-400"
              initial={{ width: 0 }}
              animate={{ width: `${(step / 6) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        )}

        <div className="pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              variants={pageVariants}
              initial="initial"
              animate="in"
              exit="out"
              transition={{ duration: 0.35 }}
            >
              {step === 1 && renderWelcome()}
              {step === 2 && renderIndustry()}
              {step === 3 && renderPreference("likes")}
              {step === 4 && renderPreference("dislikes")}
              {step === 5 && (loading ? renderLoading() : renderSelection())}
              {step === 6 && (loading ? renderLoading() : renderResults())}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
