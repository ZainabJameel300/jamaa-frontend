import QuestionPage from "./QuestionPage";

const questions = [
  "I’d happily sign up for an event even if I’ve never tried the activity before.",
  "I’d rather try a new café or venue than go back to one I already know.",
  "A last-minute change of plans feels more exciting than stressful.",
  "I don’t mind going to an event without knowing exactly what to expect.",
  "I look for chances to explore parts of Bahrain I’ve never been to.",
];

export default function AdventureQuestions(props) {
  return <QuestionPage {...props} questions={questions} />;
}
