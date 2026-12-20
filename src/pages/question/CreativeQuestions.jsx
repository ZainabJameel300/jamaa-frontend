import QuestionPage from "./QuestionPage";

const questions = [
  "I’m drawn to events where I get to make, design or imagine something.",
  "I prefer activities where I can follow my own ideas rather than set instructions.",
  "I often think of unusual ways to do everyday things.",
  "I’d rather spend time on something artistic than learn a purely practical skill.",
  "I enjoy events where there’s no single “right” way to do things.",
];

export default function CreativeQuestions(props) {
  return <QuestionPage {...props} questions={questions} />;
}
