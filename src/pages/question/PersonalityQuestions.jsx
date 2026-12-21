import { useCallback, useEffect, useRef, useState } from "react";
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
  const headingRef = useRef(null);
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { Page, title } = pages[pageIndex];
  const isLastPage = pageIndex === pages.length - 1;
  const firstQuestion = pageIndex * questionsPerPage + 1;
  const lastQuestion = (pageIndex + 1) * questionsPerPage;
  const totalQuestions = pages.length * questionsPerPage;

  useEffect(() => {
    headingRef.current?.focus();
  }, [pageIndex]);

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

    setSection((current) => {
      const nextIndex = current.pageIndex + direction;
      if (current.motion || nextIndex < 0 || nextIndex >= pages.length) return current;

      return { ...current, motion: { direction, phase: "exit" } };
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
    <main className="personality-questions">
      <header className="personality-questions__header">
        <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
        <div className="personality-questions__summary">
          <p>Choose the response that feels most like you.</p>
          <p>Questions {firstQuestion}–{lastQuestion} of {totalQuestions}</p>
        </div>
        <div
          className="personality-questions__progress"
          role="progressbar"
          aria-label="Questionnaire progress"
          aria-valuemax={totalQuestions}
          aria-valuenow={lastQuestion}
        >
          <div
            className="personality-questions__progress-fill"
            style={{ "--quiz-progress-width": `${(lastQuestion / totalQuestions) * 100}%` }}
          />
        </div>
      </header>
      <Page
        firstQuestion={firstQuestion}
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
    </main>
  );
}
