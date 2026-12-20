import { useState } from "react";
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
  const [pageIndex, setPageIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { Page, title } = pages[pageIndex];
  const isLastPage = pageIndex === pages.length - 1;

  async function nextPage() {
    if (saving) return;
    setSaveError("");

    if (!isLastPage) {
      setPageIndex(pageIndex + 1);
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
      onPrevious={pageIndex === 0 ? undefined : () => setPageIndex(pageIndex - 1)}
      onNext={nextPage}
      isLastPage={isLastPage}
      saving={saving}
      saveError={saveError}
    />
  );
}
