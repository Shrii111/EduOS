import React, { useEffect, useState } from "react";
import axios from "axios";
import styled from "styled-components";

type QuizQ = { id: number; text: string; options: { key: string; label: string }[]; correct: string };

const QUIZ_BANK: QuizQ[] = [
  { id: 1, text: "Which condition must be broken to prevent circular wait?", options: [
    { key: "A", label: "Mutual Exclusion" },
    { key: "B", label: "Hold and Wait" },
    { key: "C", label: "No Preemption" },
    { key: "D", label: "Impose Resource Ordering" },
  ], correct: "D" },
  { id: 2, text: "In Banker's Algorithm, Need = ?", options: [
    { key: "A", label: "Allocation − Max" },
    { key: "B", label: "Max − Allocation" },
    { key: "C", label: "Available − Max" },
  ], correct: "B" },
  { id: 3, text: "A cycle in a Wait-for Graph implies deadlock when:", options: [
    { key: "A", label: "Always" },
    { key: "B", label: "Single-instance resources" },
    { key: "C", label: "Never" },
  ], correct: "B" },
  { id: 4, text: "Banker's safety check uses which vectors?", options: [
    { key: "A", label: "Work and Finish" },
    { key: "B", label: "Hold and Wait" },
    { key: "C", label: "Ready and Blocked" },
  ], correct: "A" },
  { id: 5, text: "Deadlock handling strategy that avoids is:", options: [
    { key: "A", label: "Prevention" },
    { key: "B", label: "Avoidance" },
    { key: "C", label: "Detection" },
  ], correct: "B" },
  { id: 6, text: "RAG stands for:", options: [
    { key: "A", label: "Resource Allocation Graph" },
    { key: "B", label: "Ready Access Graph" },
    { key: "C", label: "Random Access Graph" },
  ], correct: "A" },
];

const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 14px;
`;

const SectionTitle = styled.h3`
  color: #1f2937;
  margin-bottom: 10px;
`;

const QuizWrap = styled.div`
  display: grid;
  gap: 12px;
`;

const QuizItem = styled.div`
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px;
  color: #111827;
`;

const Options = styled.div`
  display: grid;
  gap: 6px;
  margin-top: 6px;
`;

const OptionLabel = styled.label<{ variant?: "correct" | "wrong" | "neutral" }>`
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid
    ${({ variant }) => (variant === "correct" ? "#16a34a" : variant === "wrong" ? "#b91c1c" : "#d1d5db")};
  background:
    ${({ variant }) => (variant === "correct" ? "#ecfdf5" : variant === "wrong" ? "#fef2f2" : "#ffffff")};
  color: #111827;
  display: inline-flex;
  align-items: center;
  gap: 6px;
`;

const Row = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Btn = styled.button`
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background: #e5e7eb;
  cursor: pointer;
  font-weight: 600;
`;

const SmallNote = styled.span`
  font-size: 12px;
  color: #111827;
  font-weight: 600;
`;

type AttemptDetail = { id: number; selected?: string; correct: string };

const FunQuizPage: React.FC = () => {
  const [quizSet, setQuizSet] = useState<QuizQ[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [score, setScore] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [history, setHistory] = useState<Array<{ ts: number; ids: number[]; score: number; detail: AttemptDetail[] }>>([]);
  const api = axios.create({ baseURL: "http://localhost:5000/api/quiz" });

  const newQuiz = () => {
    const shuffled = [...QUIZ_BANK].sort(() => Math.random() - 0.5);
    setQuizSet(shuffled.slice(0, 3));
    setAnswers({});
    setScore(null);
    setSubmitted(false);
  };

  const loadHistory = async () => {
    try {
      const res = await api.get("/history");
      setHistory(res.data.history || []);
    } catch {
      try { setHistory(JSON.parse(localStorage.getItem("eduos_fun_quiz_history") || "[]")); } catch { setHistory([]); }
    }
  };

  useEffect(() => { newQuiz(); loadHistory(); }, []);

  const submit = async () => {
    let s = 0;
    const detail: AttemptDetail[] = quizSet.map((q, i) => {
      const sel = answers[`q${i+1}`];
      if (sel === q.correct) s++;
      return { id: q.id, selected: sel, correct: q.correct };
    });
    setScore(s);
    setSubmitted(true);
    const attempt = { ts: Date.now(), ids: quizSet.map(q => q.id), score: s, detail };
    const next = [...history, attempt];
    setHistory(next);
    try { await api.post("/attempt", { attempt }); } catch { try { localStorage.setItem("eduos_fun_quiz_history", JSON.stringify(next)); } catch {} }
  };

  const clearHistory = async () => {
    setHistory([]);
    try { await api.post("/attempt", { attempt: { ts: Date.now(), ids: [], score: 0, detail: [], clear: true } }); } catch {}
    try { localStorage.removeItem("eduos_fun_quiz_history"); } catch {}
  };

  return (
    <Card>
      {/* Visible banner to confirm mount */}
      <div style={{
        background: "#111827",
        color: "#f9fafb",
        padding: 8,
        borderRadius: 8,
        marginBottom: 8,
        textAlign: "center",
        fontWeight: 700,
      }}>
        Fun Quiz Loaded
      </div>
      <SectionTitle>Fun Lab – MCQ</SectionTitle>
      <Row>
        <Btn onClick={newQuiz}>New Quiz</Btn>
        <Btn onClick={() => { setAnswers({}); setSubmitted(false); setScore(null); }}>Reattempt</Btn>
        <Btn onClick={submit}>Submit</Btn>
        {score !== null && <SmallNote>{`Score: ${score}/${quizSet.length}`}</SmallNote>}
        <div style={{ flex: 1 }} />
        <Btn onClick={clearHistory}>Clear History</Btn>
      </Row>
      {quizSet.length === 0 && (
        <div style={{ padding: 10 }}>
          <SmallNote>Loading quiz… If nothing appears, click New Quiz.</SmallNote>
        </div>
      )}
      <QuizWrap>
        {quizSet.map((q, idx) => (
          <QuizItem key={q.id}>
            <div>{idx + 1}) {q.text}</div>
            <Options>
              {q.options.map((op) => {
                let variant: "correct" | "wrong" | "neutral" = "neutral";
                const sel = answers[`q${idx + 1}`];
                if (submitted) {
                  if (op.key === q.correct) variant = "correct";
                  else if (sel === op.key && sel !== q.correct) variant = "wrong";
                }
                return (
                  <OptionLabel key={op.key} variant={variant}>
                    <input
                      type="radio"
                      name={`q${idx + 1}`}
                      disabled={submitted}
                      onChange={(e) => e.target.checked && setAnswers((s) => ({ ...s, ["q" + (idx + 1)]: op.key }))}
                    /> {op.label}
                  </OptionLabel>
                );
              })}
            </Options>
          </QuizItem>
        ))}
      </QuizWrap>
      {history.length > 0 && (
        <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
          <SmallNote>
            History (latest 5): {history.slice(-5).map((h) => new Date(h.ts).toLocaleTimeString() + ` → ${h.score}/3`).join("  |  ")}
          </SmallNote>
          {/* Latest attempt detail */}
          <div>
            <SmallNote>Latest detail:</SmallNote>
            <ul>
              {history[history.length - 1].detail.map((d, i) => (
                <li key={d.id}>
                  Q{i + 1}: <span style={{ color: d.selected === d.correct ? "#16a34a" : "#b91c1c" }}>
                    {d.selected === d.correct ? "Correct" : `Wrong (you: ${d.selected ?? "-"}, ans: ${d.correct})`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
};

export default FunQuizPage;
