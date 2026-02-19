import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  Compass,
  Brain,
  Zap,
  ChevronRight,
  Star,
} from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered",
    desc: "Cosine similarity model trained on 5,000+ movies to find your perfect match.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: Sparkles,
    title: "Personalized",
    desc: "Tell us your taste — genres, industries, favorites — and we curate for you.",
    color: "from-emerald-500 to-cyan-600",
  },
  {
    icon: Zap,
    title: "Instant Results",
    desc: "Get 10 hand-picked recommendations in seconds, complete with posters and ratings.",
    color: "from-amber-500 to-orange-600",
  },
];

const FLOATING_POSTERS = [
  { emoji: "🎬", x: "10%", y: "20%", delay: 0, size: "text-5xl" },
  { emoji: "🍿", x: "85%", y: "15%", delay: 0.5, size: "text-4xl" },
  { emoji: "🎭", x: "15%", y: "75%", delay: 1, size: "text-4xl" },
  { emoji: "🎥", x: "80%", y: "70%", delay: 1.5, size: "text-5xl" },
  { emoji: "⭐", x: "50%", y: "10%", delay: 0.3, size: "text-3xl" },
  { emoji: "🎞️", x: "90%", y: "45%", delay: 0.8, size: "text-3xl" },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden">
      {/* ─── HERO SECTION ─── */}
      <section className="relative min-h-[92vh] flex items-center justify-center px-6">
        {/* Ambient background orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-full blur-[100px]" />
          <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-gradient-to-br from-amber-500/8 to-orange-500/5 rounded-full blur-[80px]" />
        </div>

        {/* Floating decorative emojis */}
        {FLOATING_POSTERS.map((item, i) => (
          <motion.div
            key={i}
            className={`absolute ${item.size} pointer-events-none opacity-20 select-none`}
            style={{ left: item.x, top: item.y }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              delay: item.delay,
              ease: "easeInOut",
            }}
          >
            {item.emoji}
          </motion.div>
        ))}

        {/* Hero Content */}
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300 mb-8">
              <Star size={14} className="text-amber-400" />
              ML-Powered Movie Discovery
            </div>

            {/* Title */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] tracking-tight mb-6">
              <span className="block text-gray-200">Find Movies</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                You'll Love
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed">
              Tell us your taste. Our AI analyzes thousands of movies using
              cosine similarity to find your perfect watchlist.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/wizard")}
                className="px-8 py-4 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-bold text-lg rounded-full shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-shadow flex items-center gap-2"
              >
                <Sparkles size={20} />
                Get Your Picks
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/explore")}
                className="px-8 py-4 bg-white/5 border border-white/10 text-white font-semibold text-lg rounded-full hover:bg-white/10 transition-colors flex items-center gap-2"
              >
                <Compass size={20} />
                Explore Movies
              </motion.button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto"
          >
            {[
              { value: "5K+", label: "Movies" },
              { value: "AI", label: "Powered" },
              { value: "10", label: "Picks" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-black bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES SECTION ─── */}
      <section className="relative px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              How It{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Works
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-lg mx-auto">
              Three simple steps to your next favorite movie.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="group relative p-8 rounded-3xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300"
              >
                {/* Icon */}
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}
                >
                  <feat.icon size={24} className="text-white" />
                </div>

                <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
                <p className="text-slate-400 leading-relaxed text-sm">
                  {feat.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center p-12 md:p-16 rounded-[2rem] bg-gradient-to-br from-emerald-500/10 via-cyan-500/5 to-purple-500/10 border border-white/[0.06] relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-black mb-4">
              Ready to Discover?
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-md mx-auto">
              Take a 30-second quiz and let our AI find movies tailored to your
              unique taste.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/wizard")}
              className="px-10 py-4 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-bold text-lg rounded-full shadow-xl shadow-emerald-500/25 flex items-center gap-2 mx-auto"
            >
              Start Now <ChevronRight size={20} />
            </motion.button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
