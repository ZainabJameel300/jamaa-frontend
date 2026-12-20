import QuestionPage from "./QuestionPage";

const questions = [
  "I leave a busy event with more energy than I arrived with.",
  "I’d rather mingle with lots of people than stay with one or two.",
  "I’m comfortable walking up to a group of strangers and introducing myself.",
  "I’m usually one of the first to start a conversation at an event.",
  "I enjoy events where meeting new people is part of the experience.",
];

export default function SocialQuestions(props) {
  return <QuestionPage {...props} questions={questions} />;
}
