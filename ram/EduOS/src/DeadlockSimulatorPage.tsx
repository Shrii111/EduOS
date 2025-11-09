import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";

type Matrix = number[][];

type AlgoResult = {
  safe: boolean;
  safeSequence: number[] | null;
  deadlocked: number[];
};


const parseMatrix = (input: string): Matrix => {
  const rows = input
    .trim()
    .split(/\n+/)
    .map((r) => r.trim())
    .filter(Boolean);
  return rows.map((r) =>
    r
      .split(/\s+/)
      .map((n) => Number(n))
      .map((n) => (Number.isFinite(n) ? n : 0))
  );
};

const parseVector = (input: string): number[] => {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => Number(n))
    .map((n) => (Number.isFinite(n) ? n : 0));
};

const formatMatrix = (m: Matrix) => m.map((r) => r.join(" ")).join("\n");

const dims = (m: Matrix) => [m.length, m[0]?.length ?? 0];

const subtract = (a: Matrix, b: Matrix): Matrix => a.map((row, i) => row.map((v, j) => Math.max(0, v - (b[i]?.[j] ?? 0))));

const vectorGte = (a: number[], b: number[]) => a.every((v, i) => v >= (b[i] ?? 0));

const bankersSafety = (allocation: Matrix, max: Matrix, available: number[]): AlgoResult => {
  const [P, R] = dims(allocation);
  const need = subtract(max, allocation);
  const work = available.slice(0, R);
  const finish = Array(P).fill(false);
  const seq: number[] = [];

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < P; i++) {
      if (!finish[i] && vectorGte(work, need[i] ?? [])) {
        for (let j = 0; j < R; j++) work[j] = work[j] + (allocation[i]?.[j] ?? 0);
        finish[i] = true;
        seq.push(i);
        progress = true;
      }
    }
  }

  const safe = finish.every(Boolean);
  const deadlocked: number[] = [];
  if (!safe) {
    for (let i = 0; i < P; i++) if (!finish[i]) deadlocked.push(i);
  }
  return { safe, safeSequence: safe ? seq : null, deadlocked };
};

const buildWaitForDeadlocks = (allocation: Matrix, max: Matrix, available: number[]): number[] => {
  const need = subtract(max, allocation);
  const [P, R] = dims(allocation);
  const waitFor: number[][] = Array.from({ length: P }, () => []);
  const avail = available.slice(0, R);
  for (let i = 0; i < P; i++) {
    const req = need[i] ?? [];
    const waiting = !vectorGte(avail, req);
    if (waiting) {
      for (let k = 0; k < P; k++) {
        if (k === i) continue;
        let holdsNeeded = false;
        for (let r = 0; r < R; r++) if ((req[r] ?? 0) > 0 && (allocation[k]?.[r] ?? 0) > 0) holdsNeeded = true;
        if (holdsNeeded) waitFor[i].push(k);
      }
    }
  }
  const visited = Array(P).fill(0);
  const inCycle = new Set<number>();
  const stack: number[] = [];
  const dfs = (u: number) => {
    visited[u] = 1;
    stack.push(u);
    for (const v of waitFor[u]) {
      if (visited[v] === 0) dfs(v);
      else if (visited[v] === 1) {
        const idx = stack.indexOf(v);
        if (idx !== -1) for (let i = idx; i < stack.length; i++) inCycle.add(stack[i]);
      }
    }
    stack.pop();
    visited[u] = 2;
  };
  for (let i = 0; i < P; i++) if (visited[i] === 0) dfs(i);
  return Array.from(inCycle).sort((a, b) => a - b);
};

const suggestRecovery = (deadlocked: number[], allocation: Matrix): string => {
  if (deadlocked.length === 0) return "No recovery needed.";
  let best = deadlocked[0];
  let maxHold = -1;
  for (const p of deadlocked) {
    const sum = (allocation[p] ?? []).reduce((s, v) => s + v, 0);
    if (sum > maxHold) {
      maxHold = sum;
      best = p;
    }
  }
  return `Terminate P${best} or preempt its resources to resolve the deadlock.`;
};

type DLProps = { initialView?: "overview" | "simulate" | "algos" | "analysis" | "learning" };

const DeadlockSimulatorPage: React.FC<DLProps> = ({ initialView }) => {
  const [allocationText, setAllocationText] = useState("0 1 0\n2 0 0\n3 0 2\n2 1 1\n0 0 2");
  const [maxText, setMaxText] = useState("7 5 3\n3 2 2\n9 0 2\n2 2 2\n4 3 3");
  const [availableText, setAvailableText] = useState("3 3 2");

  const allocation = useMemo(() => parseMatrix(allocationText), [allocationText]);
  const max = useMemo(() => parseMatrix(maxText), [maxText]);
  const available = useMemo(() => parseVector(availableText), [availableText]);

  const [result, setResult] = useState<AlgoResult | null>(null);
  const [wfDeadlocked, setWfDeadlocked] = useState<number[]>([]);
  const [view, setView] = useState<"overview" | "simulate" | "algos" | "analysis" | "learning">(initialView ?? "overview");
  const [showGraph, setShowGraph] = useState(false);
  const [analysisEdit, setAnalysisEdit] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<{ q1?: string; q2?: string; q3?: string }>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);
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
  const [quizSet, setQuizSet] = useState<QuizQ[]>([]);
  const [quizHistory, setQuizHistory] = useState<Array<{ ts: number; ids: number[]; score: number }>>(() => {
    try { return JSON.parse(localStorage.getItem("eduos_deadlock_quiz_history") || "[]"); } catch { return []; }
  });

  // Refresh quiz when entering Learning tab
  useEffect(() => {
    if (view !== "learning") return;
    const shuffled = [...QUIZ_BANK].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, 3);
    setQuizSet(chosen);
    setQuizAnswers({});
    setQuizScore(null);
  }, [view]);

  const P = allocation.length;
  const R = allocation[0]?.length ?? 0;
  const need = useMemo(() => subtract(max, allocation), [max, allocation]);

  const isValidMatrices = () => {
    if (P === 0 || R === 0) {
      alert("Matrices must not be empty");
      return false;
    }
    if (max.length !== P) {
      alert("Max rows must equal Allocation rows (P)");
      return false;
    }
    if (available.length !== R) {
      alert("Available length must equal number of resource types (R)");
      return false;
    }
    if (!allocation.every((row) => row.length === R) || !max.every((row) => row.length === R)) {
      alert("All rows in Allocation and Max must have exactly R columns");
      return false;
    }
    return true;
  };

  return (
    <Container>
      <HeaderRow>
        <h2>Deadlock Simulator</h2>
        <TabBar>
          <TabButton data-active={view === "overview"} onClick={() => setView("overview")}>Overview</TabButton>
          <TabButton data-active={view === "simulate"} onClick={() => setView("simulate")}>Simulation</TabButton>
          <TabButton data-active={view === "algos"} onClick={() => setView("algos")}>Algorithms</TabButton>
          <TabButton data-active={view === "analysis"} onClick={() => setView("analysis")}>Analysis</TabButton>
          <TabButton data-active={view === "learning"} onClick={() => setView("learning")}>Learning</TabButton>
        </TabBar>
      </HeaderRow>

      {view === "overview" && (
        <Card>
          <SectionTitle>What is a deadlock?</SectionTitle>
          <List>
            <li>A set of processes permanently blocked, each waiting for resources held by others.</li>
          </List>
          <SectionTitle>Necessary conditions</SectionTitle>
          <List>
            <li>Mutual Exclusion</li>
            <li>Hold and Wait</li>
            <li>No Preemption</li>
            <li>Circular Wait</li>
          </List>
          <SectionTitle>Prevention vs Avoidance vs Detection</SectionTitle>
          <List>
            <li>Prevention: structurally negate a condition.</li>
            <li>Avoidance: schedule to stay in safe states (Banker’s).</li>
            <li>Detection: allow and then detect cycles/waits.</li>
          </List>
          <SectionTitle>Real-world analogies</SectionTitle>
          <List>
            <li>OS resource contention</li>
            <li>Traffic gridlock at intersections</li>
          </List>
        </Card>
      )}

      {view === "learning" && (
        <Card>
          <SectionTitle>Guided Lab: Make the system safe</SectionTitle>
          <List>
            <li>Task: Adjust matrices so Banker’s algorithm finds a safe sequence.</li>
            <li>Hint: Reduce a Max entry or increase Available to satisfy a process Need ≤ Work.</li>
          </List>
          <ButtonRow>
            <Button onClick={() => {
              setAllocationText("0 2 0\n2 0 0\n3 0 3\n2 1 1\n0 0 2");
              setMaxText("7 5 3\n3 2 2\n9 0 4\n2 2 2\n4 3 3");
              setAvailableText("1 0 0");
            }}>Load Lab Scenario</Button>
            <Button onClick={() => setResult(bankersSafety(allocation, max, available))}>Check Safety</Button>
          </ButtonRow>
          <InfoRow>
            <Pill data-variant={result?.safe ? "ok" : "bad"}>{result ? (result.safe ? "Safe" : "Unsafe") : "Not checked"}</Pill>
            {result?.safeSequence && <SmallNote>{`Safe sequence: ${result.safeSequence.map((i) => "P" + i).join(" → ")}`}</SmallNote>}
          </InfoRow>

          <SectionTitle>Quiz: Deadlocks</SectionTitle>
          <Quiz>
            {quizSet.map((q, idx) => (
              <QuizItem key={q.id}>
                <div>{idx + 1}) {q.text}</div>
                <Options>
                  {q.options.map((op) => (
                    <label key={op.key}>
                      <input
                        type="radio"
                        name={`q${idx + 1}`}
                        onChange={(e) => e.target.checked && setQuizAnswers((s) => ({ ...s, ["q" + (idx + 1)]: op.key }))}
                      /> {op.label}
                    </label>
                  ))}
                </Options>
              </QuizItem>
            ))}
            <ButtonRow>
              <Button onClick={() => {
                let score = 0;
                quizSet.forEach((q, i) => {
                  const key = (quizAnswers as any)[`q${i + 1}`];
                  if (key === q.correct) score++;
                });
                setQuizScore(score);
                const attempt = { ts: Date.now(), ids: quizSet.map((q) => q.id), score };
                const next = [...quizHistory, attempt];
                setQuizHistory(next);
                try { localStorage.setItem("eduos_deadlock_quiz_history", JSON.stringify(next)); } catch {}
              }}>Submit Quiz</Button>
              {quizScore !== null && <SmallNote>{`Score: ${quizScore}/${quizSet.length}`}</SmallNote>}
            </ButtonRow>
            {quizHistory.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <SmallNote>History (latest 5): {quizHistory.slice(-5).map((h) => new Date(h.ts).toLocaleTimeString() + ` → ${h.score}/${quizSet.length}`).join("  |  ")}</SmallNote>
              </div>
            )}
          </Quiz>
        </Card>
      )}

      {view === "simulate" && (
        <Card>
          <SectionTitle>Deadlock Simulation Panel</SectionTitle>
          <Grid2>
            <div>
              <Label>Allocation matrix</Label>
              <TextArea value={allocationText} onChange={(e) => setAllocationText(e.target.value)} />
            </div>
            <div>
              <Label>Maximum demand matrix</Label>
              <TextArea value={maxText} onChange={(e) => setMaxText(e.target.value)} />
            </div>
            <div>
              <Label>Available resources</Label>
              <Input value={availableText} onChange={(e) => setAvailableText(e.target.value)} />
              <SmallNote>{`Detected P=${P}, R=${R}`}</SmallNote>
            </div>
          </Grid2>
          <PresetRow>
            <PresetButton
              onClick={() => {
                setAllocationText("0 1 0\n2 0 0\n3 0 2\n2 1 1\n0 0 2");
                setMaxText("7 5 3\n3 2 2\n9 0 2\n2 2 2\n4 3 3");
                setAvailableText("3 3 2");
              }}
            >Load SAFE example</PresetButton>
            <PresetButton
              onClick={() => {
                setAllocationText("0 1\n1 0");
                setMaxText("1 1\n1 1");
                setAvailableText("0 0");
              }}
            >Load DEADLOCK example</PresetButton>
            <PresetButton
              onClick={() => {
                setAllocationText("1 0 0\n0 1 0\n0 0 1");
                setMaxText("1 1 0\n0 1 1\n1 0 1");
                setAvailableText("0 0 0");
              }}
            >Load 3-Process Cycle</PresetButton>
          </PresetRow>
          <ButtonRow>
            <Button onClick={() => { if (!isValidMatrices()) return; setResult(bankersSafety(allocation, max, available)); }}>Avoid Deadlock (Banker’s)</Button>
            <Button onClick={() => { if (!isValidMatrices()) return; setWfDeadlocked(buildWaitForDeadlocks(allocation, max, available)); }}>Detect Deadlock (WFG)</Button>
            <Button onClick={() => setShowGraph((s) => !s)}>{showGraph ? "Hide" : "Visualize"}</Button>
          </ButtonRow>

          {showGraph && (
            <GraphWrapper>
              <RagSvg width={Math.max(400, 120 * R + 120 * P)} height={280}>
                {Array.from({ length: R }).map((_, r) => (
                  <circle key={`r${r}`} cx={60 + r * 120} cy={60} r={24} fill="#1e3a8a" />
                ))}
                {Array.from({ length: R }).map((_, r) => (
                  <text key={`rt${r}`} x={60 + r * 120} y={60} textAnchor="middle" dominantBaseline="middle" fill="#fff">R{r}</text>
                ))}
                {Array.from({ length: P }).map((_, p) => (
                  <circle
                    key={`p${p}`}
                    cx={60 + p * 120}
                    cy={200}
                    r={24}
                    fill={
                      wfDeadlocked.includes(p)
                        ? "#b91c1c"
                        : result?.deadlocked?.includes(p)
                        ? "#b91c1c"
                        : "#047857"
                    }
                  />
                ))}
                {Array.from({ length: P }).map((_, p) => (
                  <text key={`pt${p}`} x={60 + p * 120} y={200} textAnchor="middle" dominantBaseline="middle" fill="#fff">P{p}</text>
                ))}
                {allocation.map((row, p) =>
                  row.flatMap((v, r) =>
                    v > 0
                      ? [
                          <line key={`a${p}-${r}`} x1={60 + r * 120} y1={84} x2={60 + p * 120} y2={176} stroke="#6b7280" strokeWidth={2} markerEnd="url(#arrow)" />,
                        ]
                      : []
                  )
                )}
                {need.map((row, p) =>
                  row.flatMap((v, r) =>
                    v > 0
                      ? [
                          <line key={`n${p}-${r}`} x1={60 + p * 120} y1={176} x2={60 + r * 120} y2={84} stroke="#f59e0b" strokeWidth={2} markerEnd="url(#arrow)" />,
                        ]
                      : []
                  )
                )}
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b7280" />
                  </marker>
                </defs>
              </RagSvg>
              <Legend>
                <span data-c="g" /> Running
                <span data-c="r" /> Deadlocked
                <span data-c="y" /> Need edge
                <span data-c="a" /> Allocation edge
              </Legend>
            </GraphWrapper>
          )}
        </Card>
      )}

      {view === "algos" && (
        <Card>
          <SectionTitle>Explore Algorithms</SectionTitle>
          <SubTabs>
            <code>Banker’s Algorithm</code>
            <code>Wait-for Graph (Detection)</code>
            <code>RAG Visualization</code>
            <code>Prevention Techniques</code>
          </SubTabs>
          <CodeBlock>
{`// JS snippet: Banker's safety check
function safety(allocation, max, available){
  const R = allocation[0].length;
  const need = max.map((row,i)=>row.map((v,j)=>v-allocation[i][j]));
  const work = available.slice(0, R);
  const finish = Array(allocation.length).fill(false);
  const seq = [];
  let changed=true;
  while(changed){
    changed=false;
    for(let i=0;i<allocation.length;i++){
      if(!finish[i] && need[i].every((v,j)=>v<=work[j])){
        for(let j=0;j<R;j++) work[j]+=allocation[i][j];
        finish[i]=true; seq.push(i); changed=true;
      }
    }
  }
  return finish.every(Boolean)? seq : null;
}`}
          </CodeBlock>
          <CodeBlock>
{`// JS snippet: Wait-for Graph detection (conceptual)
function detectWFG(allocation, max, available){
  const P = allocation.length, R = allocation[0].length;
  const need = max.map((row,i)=>row.map((v,j)=>v-allocation[i][j]));
  const waitFor = Array.from({length:P},()=>[]);
  for(let i=0;i<P;i++){
    const canRun = need[i].every((v,j)=>available[j]>=v);
    if(!canRun){
      for(let k=0;k<P;k++) if(k!==i){
        let shares=false; for(let r=0;r<R;r++) if(need[i][r]>0 && allocation[k][r]>0) shares=true;
        if(shares) waitFor[i].push(k);
      }
    }
  }
  // find cycles with DFS
  const vis=Array(P).fill(0), stack=[]; const cyc=new Set();
  const dfs=(u)=>{ vis[u]=1; stack.push(u);
    for(const v of waitFor[u]){ if(vis[v]===0) dfs(v); else if(vis[v]===1){ const idx=stack.indexOf(v); if(idx!==-1) for(let t=idx;t<stack.length;t++) cyc.add(stack[t]); }}
    stack.pop(); vis[u]=2; };
  for(let i=0;i<P;i++) if(vis[i]===0) dfs(i);
  return Array.from(cyc).sort((a,b)=>a-b);
}`}
          </CodeBlock>
          <CodeBlock>
{`// Generic cycle detection in directed graph (adjacency list)
function hasCycle(adj){
  const n = adj.length; const vis = Array(n).fill(0);
  const dfs = (u)=>{ vis[u]=1; for(const v of adj[u]){ if(vis[v]===0){ if(dfs(v)) return true; } else if(vis[v]===1){ return true; } } vis[u]=2; return false; };
  for(let i=0;i<n;i++) if(vis[i]===0 && dfs(i)) return true;
  return false;
}`}
          </CodeBlock>
        </Card>
      )}

      {view === "analysis" && (
        <Card>
          <SectionTitle>Analysis & Output</SectionTitle>
          <ButtonRow>
            <Button onClick={() => { if (!isValidMatrices()) return; setResult(bankersSafety(allocation, max, available)); }}>Compute Safety</Button>
            <Button onClick={() => { if (!isValidMatrices()) return; setWfDeadlocked(buildWaitForDeadlocks(allocation, max, available)); }}>Detect Cycles</Button>
          </ButtonRow>
          <InfoRow>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <input type="checkbox" checked={analysisEdit} onChange={() => setAnalysisEdit((s) => !s)} />
              Edit Allocation & Max in Analysis
            </label>
            <SmallNote>Need is computed as Max - Allocation</SmallNote>
          </InfoRow>
          <Grid2>
            <div>
              <Label>Need matrix</Label>
              <TextArea readOnly value={formatMatrix(need)} />
            </div>
            <div>
              <Label>Allocation</Label>
              <TextArea
                readOnly={!analysisEdit}
                value={analysisEdit ? allocationText : formatMatrix(allocation)}
                onChange={(e) => analysisEdit && setAllocationText(e.target.value)}
              />
            </div>
            <div>
              <Label>Max</Label>
              <TextArea
                readOnly={!analysisEdit}
                value={analysisEdit ? maxText : formatMatrix(max)}
                onChange={(e) => analysisEdit && setMaxText(e.target.value)}
              />
            </div>
          </Grid2>
          <InfoRow>
            <Pill data-variant={result?.safe ? "ok" : "bad"}>{result ? (result.safe ? "Safe" : "Unsafe") : "Not computed"}</Pill>
            {result?.safeSequence && <SmallNote>{`Safe sequence: ${result.safeSequence.map((i) => "P" + i).join(" → ")}`}</SmallNote>}
            {wfDeadlocked.length > 0 && <SmallNote>{`Deadlocked: ${wfDeadlocked.map((i) => "P" + i).join(", ")}`}</SmallNote>}
          </InfoRow>
          <Recovery>
            {suggestRecovery(wfDeadlocked.length ? wfDeadlocked : result?.deadlocked ?? [], allocation)}
          </Recovery>
        </Card>
      )}
    </Container>
  );
};

export default DeadlockSimulatorPage;

const Container = styled.div`
  padding: 1.4rem;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 0.6rem;
`;

const TabBar = styled.div`
  display: flex;
  gap: 6px;
`;

const TabButton = styled.button`
  background: #e5e7eb;
  border: 1px solid #d1d5db;
  color: #111827;
  padding: 6px 10px;
  border-radius: 8px;
  font-weight: 600;
  &[data-active="true"] { background: #354f52; color: #fff; border-color: #354f52; }
`;

const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 1.2rem;
  color: #111827;
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  color: #1f2937;
  margin-bottom: 0.6rem;
`;

const List = styled.ul`
  padding-left: 1rem;
  display: grid;
  gap: 2px;
  li { color: #1f2937; }
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
`;

const Label = styled.div`
  font-weight: 600;
  margin-bottom: 6px;
  color: #1f2937;
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 120px;
  border: 1px solid #bfbfbf;
  border-radius: 8px;
  padding: 8px;
`;

const Input = styled.input`
  width: 100%;
  border: 1px solid #bfbfbf;
  border-radius: 8px;
  padding: 8px;
`;

const SmallNote = styled.div`
  margin-top: 6px;
  font-size: 0.92rem;
  color: #374151;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0;
`;

const Button = styled.button`
  background: #84a98c;
  border: none;
  color: white;
  padding: 0.45rem 0.9rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 700;
  &:hover { background: #52796f; }
`;

const PresetRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 8px 0 4px 0;
`;

const PresetButton = styled.button`
  background: #e5e7eb;
  border: 1px solid #d1d5db;
  color: #111827;
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  &:hover { background: #d1d5db; }
`;

const RagSvg = styled.svg`
  width: 100%;
  max-width: 100%;
`;

const GraphWrapper = styled.div`
  display: grid;
  gap: 10px;
`;

const Legend = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 0.92rem;
  color: #111827;
  span { display: inline-block; width: 12px; height: 12px; border-radius: 3px; border: 1px solid #d1d5db; margin-right: 4px; }
  span[data-c="g"] { background: #047857; }
  span[data-c="r"] { background: #b91c1c; }
  span[data-c="y"] { background: #f59e0b; }
  span[data-c="a"] { background: #6b7280; }
`;

const SubTabs = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
`;

const CodeBlock = styled.pre`
  background: #0b1021;
  color: #e5e7eb;
  padding: 12px;
  border-radius: 8px;
  overflow: auto;
`;

const InfoRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
`;

const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 9999px;
  font-weight: 700;
  color: #fff;
  background: #6b7280;
  &[data-variant="ok"] { background: #047857; }
  &[data-variant="bad"] { background: #b91c1c; }
`;

const Recovery = styled.div`
  margin-top: 8px;
  font-weight: 600;
  color: #1f2937;
`;

// Learning tab styles
const Quiz = styled.div`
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
