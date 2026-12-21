import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { savePersonalityScores } from "../../services/profileService";
import AdventureQuestions from "./AdventureQuestions";
import SocialQuestions from "./SocialQuestions";
import CreativeQuestions from "./CreativeQuestions";
import EnergyQuestions from "./EnergyQuestions";
import "../../style/PersonalityQuestions.css";

const pages = [
  { Page: AdventureQuestions, title: "Adventurous ↔ Routine-loving" },
  { Page: SocialQuestions, title: "Social ↔ Reserved" },
  { Page: CreativeQuestions, title: "Creative ↔ Practical" },
  { Page: EnergyQuestions, title: "Energetic ↔ Relaxed" },
];

const questionsPerPage = 5;
export default function PersonalityQuestions() {
  const [{ pageIndex, motion }, setSection] = useState({ pageIndex: 0, motion: null });
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { Page, title } = pages[pageIndex];
  const isLastPage = pageIndex === pages.length - 1;

  const finishMotion = useCallback(() => {
    setSection((current) => {
      if (!motion || current.motion !== motion) return current;
      if (motion.phase === "exit") {
        return {
          pageIndex: current.pageIndex + motion.direction,
          motion: { direction: motion.direction, phase: "enter" },
        };
      }
      return { ...current, motion: null };
    });
  }, [motion]);

  useEffect(() => {
    if (!motion) return;

    // Keep navigation usable if the CSS animation is interrupted.
    const fallback = window.setTimeout(finishMotion, 250);
    return () => window.clearTimeout(fallback);
  }, [motion, finishMotion]);

  function changeSection(direction) {
    if (saving) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setSection((current) => {
      const nextIndex = current.pageIndex + direction;
      if (current.motion || nextIndex < 0 || nextIndex >= pages.length) return current;

      return reduceMotion
        ? { pageIndex: nextIndex, motion: null }
        : { ...current, motion: { direction, phase: "exit" } };
    });
  }

  async function nextPage() {
    if (saving || motion) return;
    setSaveError("");

    if (!isLastPage) {
      changeSection(1);
      return;
    }

    const scores = pages.map((_, index) => {
      const firstQuestion = index * questionsPerPage + 1;
      let total = 0;

      for (let number = firstQuestion; number < firstQuestion + questionsPerPage; number++) {
        total += answers[number];
      }

      return ((total + 15) / 30) * 100;
    });

    const [adventurous, social, creative, energetic] = scores;
    setSaving(true);

    try {
      const saved = await savePersonalityScores({ adventurous, social, creative, energetic });
      setUser((current) => current?._id === saved._id ? { ...current, ...saved } : current);
      navigate("/personality-test/results", { replace: true });
    } catch (error) {
      setSaveError(error.response?.data?.message || "Couldn't save your results. Try Finish again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page
      title={title}
      firstQuestion={pageIndex * questionsPerPage + 1}
      totalQuestions={pages.length * questionsPerPage}
      answers={answers}
      onAnswer={(number, value) => setAnswers((current) => ({ ...current, [number]: value }))}
      onPrevious={pageIndex === 0 ? undefined : () => changeSection(-1)}
      onNext={nextPage}
      isLastPage={isLastPage}
      saving={saving}
      saveError={saveError}
      motion={motion}
      onMotionEnd={finishMotion}
    />
  );
}
