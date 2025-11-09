import React, { useEffect, useState } from "react";
import StarBackground from "./StarBackground";
import { FaRocket } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);

  // Trigger fade-in animations
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Speak welcome message only once per session
  useEffect(() => {
    const hasSpoken = sessionStorage.getItem("eduosWelcomeSpoken");
    if (!hasSpoken && "speechSynthesis" in window) {
      const msg = new SpeechSynthesisUtterance(
        "Welcome to Mini OS Simulator!"
      );
      msg.lang = "en-US";
      msg.rate = 1.5;
      window.speechSynthesis.speak(msg);
      sessionStorage.setItem("eduosWelcomeSpoken", "true");
    }
  }, []);

  // Play whoosh sound and launch rocket
  const handleJourneyClick = () => {
    const whooshAudio = new Audio("/sounds/whoosh.mp3");

    // Start rocket lift immediately
    setIsLaunching(true);

    // Play whoosh immediately
    whooshAudio.play().catch(() => {});

    // Navigate after whoosh finishes
    whooshAudio.onended = () => {
      navigate("/dashboard");
    };
  };

  return (
    <div className="relative w-screen min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0d0d0d] via-[#1a1a2e] to-[#0d0d0d] text-white">
      <StarBackground />

      <div className="text-center px-6 z-10">
        <h1
          className={`text-5xl md:text-6xl font-bold mb-4 text-[#C9A0DC] drop-shadow-lg transform transition-all duration-1000 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-10"
          }`}
        >
          EduOS – Mini OS Simulator
        </h1>

        <p
          className={`text-lg md:text-xl text-[#E0CFFF] mb-12 max-w-2xl mx-auto drop-shadow-md text-center transform transition-all duration-1000 delay-200 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <span className="block">
            Dive into the world of OS — manage processes, memory, files, and deadlocks in an interactive, hands-on simulator!
          </span>
          <span className="block mt-4 font-semibold">
            Explore. Experiment. Execute. Your mini Operating System adventure starts here.
          </span>
        </p>

        <div
          className={`flex justify-center transform transition-all duration-1000 delay-400 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <button
            onClick={handleJourneyClick}
            className="relative px-10 py-4 bg-[#7B68EE] hover:bg-[#9B59B6] rounded-2xl text-white font-semibold flex items-center gap-3 justify-center transform hover:scale-105 transition"
          >
            <span className="absolute inset-0 bg-[#9B59B6] rounded-2xl opacity-30 blur-xl animate-pulse -z-10"></span>
            Journey Begins{" "}
            <FaRocket
              className={`${
                isLaunching
                  ? "transition-transform duration-700 -translate-y-48"
                  : "animate-bounce"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
