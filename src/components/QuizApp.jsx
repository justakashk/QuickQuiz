import React, { useEffect, useRef, useState } from "react";
import questions from "../schema/questions.json";
import { speak, stopSpeech } from "../utils/speech";

const QUESTION_TIME = 5; // seconds

export default function QuizApp() {
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [reveal, setReveal] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [clock, setClock] = useState(new Date());

  const timerRef = useRef(null);
  const revealTimeoutRef = useRef(null);

  const total = questions.length;
  const current = questions[index];

  /* ---------------- CLOCK ---------------- */
  useEffect(() => {
    const c = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(c);
  }, []);

  /* ---------------- PAUSE HOTKEY ---------------- */
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.shiftKey && e.code === "KeyM") {
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ---------------- TIMER ---------------- */
  useEffect(() => {
    if (paused || reveal || ended) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          triggerReveal();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [paused, reveal, ended]);

  /* ---------------- SPEECH ON QUESTION ---------------- */
  useEffect(() => {
    if (!current || paused || ended) return;

    speak(
      `${current.question}. Options are: ${current.options.join(", ")}`
    );

    return () => stopSpeech();
  }, [index, paused, ended]);

  /* ---------------- REVEAL LOGIC ---------------- */
  function triggerReveal() {
    setReveal(true);

    revealTimeoutRef.current = setTimeout(() => {
      speak(`Correct answer is ${current.options[current.correctIndex]}`);
    }, 450);

    setTimeout(() => {
      nextQuestion();
    }, 2000);
  }

  /* ---------------- NEXT QUESTION ---------------- */
  function nextQuestion() {
    stopSpeech();
    setReveal(false);
    setTimeLeft(QUESTION_TIME);

    if (index + 1 >= total) {
      setEnded(true);
    } else {
      setIndex((i) => i + 1);
    }
  }

  /* ---------------- PAUSE EFFECT ---------------- */
  useEffect(() => {
    if (paused) {
      clearInterval(timerRef.current);
      stopSpeech();
    }
  }, [paused]);

  /* ---------------- CLEANUP ---------------- */
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(revealTimeoutRef.current);
      stopSpeech();
    };
  }, []);

  /* ---------------- END SCREEN ---------------- */
  if (ended) {
    return (
      <div className="screen end">
        <h1>🎉 Quiz End 🎉</h1>
        <p>You completed the quiz</p>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="top">
        <div>
          Question {index + 1} / {total}
        </div>
        <div>{clock.toLocaleTimeString()}</div>
      </div>

      <div className="progress">
        <div
          className="bar"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      {paused && <div className="paused">⏸ Paused</div>}

      <div className="card">
        <h2>{current.question}</h2>

        <div className="options">
          {current.options.map((opt, i) => (
            <div
              key={i}
              className={`option ${
                reveal && i === current.correctIndex ? "correct" : ""
              }`}
            >
              {opt}
            </div>
          ))}
        </div>

        <div className="timer">⏱ {timeLeft}s</div>
      </div>
    </div>
  );
}
