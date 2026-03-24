import { Toaster } from "@/components/ui/sonner";
import { BarChart2, Home as HomeIcon, Loader2, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { AddHabit } from "./pages/AddHabit";
import { Home } from "./pages/Home";
import { Progress } from "./pages/Progress";

type Tab = "home" | "add" | "progress";

function LoginScreen() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm text-center"
      >
        <div className="text-6xl mb-4">🔥</div>
        <h1 className="text-3xl font-bold font-display text-foreground mb-2">
          StreakUp
        </h1>
        <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
          Build powerful daily habits.
          <br />
          Track your progress, maintain your streaks.
        </p>
        <button
          type="button"
          onClick={login}
          disabled={isLoggingIn || isInitializing}
          className="w-full bg-primary text-primary-foreground py-3.5 rounded-full font-bold text-sm tracking-wide shadow-teal transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
          data-ocid="login.primary_button"
        >
          {(isLoggingIn || isInitializing) && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {isInitializing
            ? "Loading..."
            : isLoggingIn
              ? "Connecting..."
              : "Get Started"}
        </button>
        <p className="text-xs text-muted-foreground mt-4">
          Secure login · Your data stays private
        </p>
      </motion.div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [tab, setTab] = useState<Tab>("home");

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading StreakUp...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  return (
    <>
      {/* Desktop centering wrapper */}
      <div className="min-h-screen bg-[oklch(0.93_0.01_84)] flex items-start justify-center">
        <div className="w-full max-w-[430px] min-h-screen bg-background relative flex flex-col shadow-xl">
          {/* Page Content */}
          <div className="flex-1 overflow-hidden pb-20">
            <AnimatePresence mode="wait">
              {tab === "home" && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <Home onAddHabit={() => setTab("add")} />
                </motion.div>
              )}
              {tab === "add" && (
                <motion.div
                  key="add"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <AddHabit onSuccess={() => setTab("home")} />
                </motion.div>
              )}
              {tab === "progress" && (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <Progress />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Tab Bar */}
          <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-card border-t border-border flex items-center px-6 py-3 z-50">
            <button
              type="button"
              onClick={() => setTab("home")}
              className={`flex-1 flex flex-col items-center gap-1 py-1 transition-colors ${
                tab === "home"
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.link"
              aria-label="Home"
            >
              <HomeIcon className="h-5 w-5" />
              <span className="text-[10px] font-semibold uppercase tracking-wide">
                Home
              </span>
            </button>

            {/* Center FAB */}
            <button
              type="button"
              onClick={() => setTab("add")}
              className={`w-14 h-14 -mt-6 rounded-full flex items-center justify-center shadow-teal transition-all active:scale-90 ${
                tab === "add" ? "bg-foreground" : "bg-primary"
              }`}
              data-ocid="nav.primary_button"
              aria-label="Add Habit"
            >
              <Plus className="h-6 w-6 text-primary-foreground" />
            </button>

            <button
              type="button"
              onClick={() => setTab("progress")}
              className={`flex-1 flex flex-col items-center gap-1 py-1 transition-colors ${
                tab === "progress"
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.link"
              aria-label="Progress"
            >
              <BarChart2 className="h-5 w-5" />
              <span className="text-[10px] font-semibold uppercase tracking-wide">
                Progress
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 pointer-events-none flex justify-center pb-1 z-10">
        <p className="text-[10px] text-muted-foreground opacity-50">
          © {new Date().getFullYear()} Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            className="underline pointer-events-auto"
            target="_blank"
            rel="noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>

      <Toaster />
    </>
  );
}
