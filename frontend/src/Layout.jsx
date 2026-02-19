import { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Film, Compass, Sparkles, Menu, X } from "lucide-react";
import logo from "./assets/logo.png";
import useMobile from "./hooks/useIsMobile";

const NAV_LINKS = [
  { to: "/", label: "Home", icon: Film },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/wizard", label: "Get Started", icon: Sparkles, cta: true },
];

export default function Layout() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { isMobile, m } = useMobile();

  return (
    <div className="min-h-screen bg-slate-950 text-white font-['Inter',_sans-serif]">
      {/* ─── NAVBAR ─── */}
      <nav
        className={`fixed ${m("top-3 left-5 right-5", "top-3 left-50 right-310")} ${scrolled ? "border-2 bg-white/4" : "border-2 border-transparent bg-slate-950/80"} z-50 rounded-full transition-all duration-300 backdrop-blur-xl border-black shadow-lg shadow-black/20`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full bg-transparent flex items-center justify-center shadow-lg shadow-black/20 group-hover:shadow-black/40 transition-shadow">
              <img
                style={{
                  scale: "2.1",
                  paddingTop: "3px",
                  paddingLeft: "0.2px",
                }}
                className="text-black"
                src={logo}
                alt=""
              />
            </div>
            <span
              className={`font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent`}
            >
              Movie Recommender
            </span>
          </NavLink>

          {/* Mobile Hamburger */}
          {isMobile && (
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
        </div>
      </nav>
      <nav
        className={`fixed ${m("top-23 left-5 right-5 ", "top-3 left-50 right-310")} z-50 rounded-4xl transition-all duration-300 backdrop-blur-xl border-black shadow-lg shadow-black/20`}
      >
        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className={`md:hidden  backdrop-blur-xl overflow-hidden  ${scrolled ? "border-1 border-black rounded-4xl  bg-black/4" : "border-1 border-transparent bg-slate-950/80"}`}
            >
              <div className="px-6 py-4 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    className={({ isActive }) =>
                      `px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-3 ${
                        isActive
                          ? "text-white bg-white/10"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`
                    }
                  >
                    <link.icon size={18} />
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Desktop Nav */}
      {!isMobile && (
        <nav
          className={`fixed top-3 left-275 right-40 ${scrolled ? "border-2 bg-white/4" : "border-2 border-transparent bg-slate-950/80"} z-50 rounded-full transition-all duration-300 backdrop-blur-xl border-black shadow-lg shadow-black/20`}
        >
          <div className="flex items-center pl-5 py-3 gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  link.cta
                    ? `ml-4 px-5 inline-flex gap-2 py-2.5 rounded-full text-md font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 text-black hover:shadow-lg hover:shadow-emerald-500/30 transition-all`
                    : `px-4 py-3 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                        isActive
                          ? "text-white bg-white/10 backdrop-blur-xl border-1 border-black"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`
                }
              >
                <link.icon size={22} />
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}

      {/* ─── PAGE CONTENT ─── */}
      <main className="pt-16">
        <Outlet />
      </main>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-white/5 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Film size={16} />
            <span>Movie Recommender — AI-Powered Movie Recommendations</span>
          </div>
          <div className="flex items-center gap-6 text-slate-600 text-xs">
            <span>Built with ML & ❤️</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
