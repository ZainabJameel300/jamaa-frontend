import { useEffect, useRef } from "react";
import { Link } from "react-router";

const responseOptions = [
  { label: "Strongly agree", value: 3 },
  { label: "Agree", value: 2 },
  { label: "Slightly agree", value: 1 },
  { label: "Neutral", value: 0 },
  { label: "Slightly disagree", value: -1 },
  { label: "Disagree", value: -2 },
  { label: "Strongly disagree", value: -3 },
];

export default function QuestionPage({
  title, questions, firstQuestion, totalQuestions, answers,
  onAnswer, onPrevious, onNext, isLastPage, saving, saveError, motion, onMotionEnd,
}) {
  const headingRef = useRef(null);
  const lastQuestion = firstQuestion + questions.length - 1;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    onNext();
  }

  return (
    <main className="personality-questions">
      <header className="personality-questions__header">
        <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
        <div className="personality-questions__summary">
          <p>Choose the response that feels most like you.</p>
          <p>Questions {firstQuestion}–{lastQuestion} of {totalQuestions}</p>
        </div>
        <progress aria-label="Questionnaire progress" value={lastQuestion} max={totalQuestions} />
      </header>

      <form onSubmit={handleSubmit}>
        <div
          className="personality-questions__card"
          data-motion={motion?.phase}
          style={motion ? { "--quiz-slide-distance": `${motion.direction * 18}px` } : undefined}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && motion) onMotionEnd();
          }}
        >
          {questions.map((question, index) => {
            const number = firstQuestion + index;

            return (
              <fieldset className="personality-questions__question" key={number}>
                <legend>
                  <span className="personality-questions__number">{String(number).padStart(2, "0")}</span>
                  {question}
                </legend>
                <div className="personality-questions__scale">
                  <span className="personality-questions__agree" aria-hidden="true">Agree</span>
                  <div className="personality-questions__options">
                    {responseOptions.map(({ label, value }) => (
                      <label className="personality-questions__option" key={value}>
                        <input
                          type="radio"
                          name={`question-${number}`}
                          value={value}
                          aria-label={label}
                          checked={answers[number] === value}
                          onChange={() => onAnswer(number, value)}
                          disabled={saving || Boolean(motion)}
                          required
                        />
                        <span aria-hidden="true" />
                      </label>
                    ))}
                  </div>
                  <span className="personality-questions__disagree" aria-hidden="true">Disagree</span>
                </div>
              </fieldset>
            );
          })}
        </div>

        {saveError && <p className="personality-questions__error" role="alert">{saveError}</p>}
        <div className="personality-questions__actions">
          {!onPrevious ? (
            <Link
              className="personality-questions__button"
              to="/personality-test"
              aria-disabled={Boolean(motion)}
              onClick={(event) => {
                if (motion) event.preventDefault();
              }}
            >
              <span aria-hidden="true">←</span> Previous
            </Link>
          ) : (
            <button
              className="personality-questions__button"
              type="button"
              onClick={onPrevious}
              disabled={saving || Boolean(motion)}
            >
              <span aria-hidden="true">←</span> Previous
            </button>
          )}
          <button className="personality-questions__button personality-questions__button--primary" type="submit" disabled={saving || Boolean(motion)}>
            {saving ? "Saving…" : isLastPage ? "Finish" : "Next"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </main>
  );
}
