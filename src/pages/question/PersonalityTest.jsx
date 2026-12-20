import { Link } from "react-router";
import testImage from "../../assets/test.png";
import "../../style/PersonalityTest.css";

export default function PersonalityTestIntro() {
  return (
    <main className="test-intro">
      <section>
        <h1>Find your kind of gathering.</h1>
        <p>
          A short personality test to help you discover events in Bahrain
          that fit how you like to spend your time.
        </p>

        <dl className="test-intro__facts">
          <div><dt>Time to complete</dt><dd>~5 min</dd></div>
          <div><dt>Statements</dt><dd>20</dd></div>
          <div><dt>Dimensions</dt><dd>4</dd></div>
        </dl>

        <Link className="test-intro__start" to="/personality-test/questions">
          Start test <span aria-hidden="true">→</span>
        </Link>
      </section>

      <img
        className="test-intro__image"
        src={testImage}
        alt="The four dimensions: Adventure, Social, Creativity, and Energy"
      />
    </main>
  );
}
