import { useEffect, useRef } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import flower from "../../assets/flower.png";
import { getPersonalityResults } from "../../../utils/personalityResults";
import "../../style/PersonalityResults.css";

const dimensions = [
  {
    name: "adventure",
    positive: "Adventurous",
    negative: "Routine-loving",
    positiveDescription: "You enjoy trying new activities, exploring unfamiliar places, and leaving room for surprises in your plans.",
    negativeDescription: "You enjoy familiar places, dependable plans, and events where you know what to expect.",
  },
  {
    name: "social",
    positive: "Social",
    negative: "Reserved",
    positiveDescription: "You enjoy meeting new people, starting conversations, and finding events that bring people together.",
    negativeDescription: "You enjoy smaller gatherings where you can get to know people at your own pace.",
  },
  {
    name: "creativity",
    positive: "Creative",
    negative: "Practical",
    positiveDescription: "You enjoy making things, experimenting with ideas, and finding your own way through an activity.",
    negativeDescription: "You enjoy hands-on activities with a clear purpose and skills you can use in everyday life.",
  },
  {
    name: "energy",
    positive: "Energetic",
    negative: "Relaxed",
    positiveDescription: "You enjoy lively events, plenty of movement, and weekends with lots to do.",
    negativeDescription: "You enjoy quieter settings, slower-paced activities, and gatherings with room to unwind.",
  },
];

export default function PersonalityResults() {
  const { user } = useAuth();
  const heading = useRef(null);
  const scores = getPersonalityResults(user);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  if (!scores) return <Navigate to="/personality-test" replace />;

  const strongestIndex = scores.reduce(
    (strongest, score, index) => Math.abs(score - 50) > Math.abs(scores[strongest] - 50) ? index : strongest,
    0,
  );
  const strongestScore = scores[strongestIndex];
  const strongestDimension = dimensions[strongestIndex];
  const leansPositive = strongestScore > 50;
  let title = "The Balanced";
  let description = "You feel at home in a mix of settings. The kind of gathering you enjoy can depend on your mood and who’s there.";

  if (strongestScore !== 50) {
    title = `The ${leansPositive ? strongestDimension.positive : strongestDimension.negative}`;
    description = leansPositive ? strongestDimension.positiveDescription : strongestDimension.negativeDescription;
  }

  return (
    <div className="personality-results">
      <header className="personality-results__banner">
        <div>
          <p className="personality-results__eyebrow">Your Jamaa personality</p>
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
          <p className="personality-results__description">{description}</p>
        </div>
        <img className="personality-results__flower" src={flower} alt="" />
      </header>

      <section className="personality-results__breakdown" aria-labelledby="personality-breakdown">
        <p className="personality-results__eyebrow">Your personality breakdown</p>
        <h2 id="personality-breakdown">Where you land on each spectrum</h2>
        <ul className="personality-results__spectrums">
          {dimensions.map(({ name, positive, negative }, index) => {
            const positiveScore = Math.round(scores[index]);
            const negativeScore = 100 - positiveScore;

            return (
              <li className={`personality-results__spectrum personality-results__spectrum--${name}`} key={name}>
                <div className="personality-results__labels">
                  <span>{positive} <strong>{positiveScore}%</strong></span>
                  <span><strong>{negativeScore}%</strong> {negative}</span>
                </div>
                <div className="personality-results__track" aria-hidden="true">
                  <div className="personality-results__fill" style={{ width: `${scores[index]}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="personality-results__actions">
        <Link className="personality-results__button" to="/personality-test/questions">Retake test</Link>
        <Link className="personality-results__button personality-results__button--primary" to="/event">
          Explore events <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
