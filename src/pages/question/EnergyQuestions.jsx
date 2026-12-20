import QuestionPage from "./QuestionPage";

const questions = [
  "My ideal weekend is packed with plans and things to do.",
  "I’d pick a lively night out over a slow, quiet evening.",
  "I’d choose a hike, dance class or match over a quiet sit-down event.",
  "I like events that keep me moving the whole time.",
  "Loud music, movement and a lively crowd make an event better for me.",
];

export default function EnergyQuestions(props) {
  return <QuestionPage {...props} questions={questions} />;
}
