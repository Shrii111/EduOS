import React, { useMemo, useState } from "react";
import styled from "styled-components";
import DeadlockSimulatorPage from "./DeadlockSimulatorPage";

// ---- Scheduling demo (FCFS / Round Robin) ----

type Proc = { pid: string; arrival: number; burst: number };

type GanttItem = { pid: string; start: number; end: number };

function fcfs(procs: Proc[]): GanttItem[] {
  const p = [...procs].sort((a, b) => a.arrival - b.arrival);
  let t = 0;
  const out: GanttItem[] = [];
  for (const x of p) {
    if (t < x.arrival) t = x.arrival;
    out.push({ pid: x.pid, start: t, end: t + x.burst });
    t += x.burst;
  }
  return out;
}

function rr(procs: Proc[], q: number): GanttItem[] {
  const ready: Proc[] = [];
  const byArr = [...procs].sort((a, b) => a.arrival - b.arrival);
  let idx = 0;
  let t = 0;
  const rem = new Map<string, number>();
  for (const p of procs) rem.set(p.pid, p.burst);
  const out: GanttItem[] = [];
  while (idx < byArr.length || ready.length) {
    while (idx < byArr.length && byArr[idx].arrival <= t) ready.push(byArr[idx++]);
    if (!ready.length) {
      t = byArr[idx].arrival;
      continue;
    }
    const cur = ready.shift()!;
    const need = rem.get(cur.pid) || 0;
    const use = Math.min(need, q);
    out.push({ pid: cur.pid, start: t, end: t + use });
    t += use;
    const left = need - use;
    rem.set(cur.pid, left);
    while (idx < byArr.length && byArr[idx].arrival <= t) ready.push(byArr[idx++]);
    if (left > 0) ready.push(cur);
  }
  return out;
}

// ---- Memory: Page replacement demo (FIFO / LRU) ----

function pageSim(ref: number[], frames: number, policy: "FIFO" | "LRU") {
  const frame: number[] = [];
  const lastUsed = new Map<number, number>();
  const q: number[] = []; // for FIFO order
  let faults = 0;
  ref.forEach((p, i) => {
    if (frame.includes(p)) {
      lastUsed.set(p, i);
      return;
    }
    faults++;
    if (frame.length < frames) {
      frame.push(p);
      q.push(p);
    } else {
      if (policy === "FIFO") {
        const victim = q.shift()!;
        const idx = frame.indexOf(victim);
        frame[idx] = p;
        q.push(p);
      } else {
        // LRU: replace page with min lastUsed
        let victim = frame[0];
        let min = lastUsed.get(victim) ?? -1;
        for (const f of frame) {
          const lu = lastUsed.get(f) ?? -1;
          if (lu < min) { victim = f; min = lu; }
        }
        const vidx = frame.indexOf(victim);
        frame[vidx] = p;
      }
    }
    lastUsed.set(p, i);
  });
  return faults;
}

const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 14px;
`;

const SectionTitle = styled.h3`
  color: #1f2937;
  margin-bottom: 10px;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
`;

const Input = styled.input`
  padding: 8px 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
`;

const Mono = styled.pre`
  background: #0b1021;
  color: #e5e7eb;
  padding: 10px;
  border-radius: 8px;
  overflow: auto;
`;

const Gantt = ({ data }: { data: GanttItem[] }) => {
  if (!data.length) return null;
  const end = data[data.length - 1].end;
  const scale = Math.max(400, end * 40);
  return (
    <svg width={scale} height={70} style={{ background: "#111827", borderRadius: 8 }}>
      {data.map((g, i) => (
        <g key={i}>
          <rect x={g.start * 40} y={10} width={(g.end - g.start) * 40} height={24} fill="#4ade80" rx={6} />
          <text x={g.start * 40 + 6} y={26} fill="#111827" fontWeight={700}>{g.pid}</text>
          <text x={g.start * 40} y={50} fill="#e5e7eb" fontSize={10}>{g.start}</text>
          <text x={g.end * 40 - 12} y={50} fill="#e5e7eb" fontSize={10}>{g.end}</text>
        </g>
      ))}
    </svg>
  );
};

const FunLabPage: React.FC = () => {
  // Scheduling demo state
  const [list, setList] = useState<string>("P1 0 5\nP2 1 3\nP3 2 4");
  const [quantum, setQuantum] = useState<number>(2);
  const procs = useMemo<Proc[]>(() => list.split(/\n+/).filter(Boolean).map(r => {
    const [pid, a, b] = r.trim().split(/\s+/);
    return { pid, arrival: Number(a), burst: Number(b) };
  }), [list]);
  const fcfsG = useMemo(() => fcfs(procs), [procs]);
  const rrG = useMemo(() => rr(procs, quantum), [procs, quantum]);

  // Memory demo state
  const [refStr, setRefStr] = useState<string>("7 0 1 2 0 3 0 4 2 3 0 3 2");
  const [frames, setFrames] = useState<number>(3);
  const refs = useMemo(() => refStr.split(/\s+/).filter(Boolean).map(Number), [refStr]);
  const fifoFaults = useMemo(() => pageSim(refs, frames, "FIFO"), [refs, frames]);
  const lruFaults  = useMemo(() => pageSim(refs, frames, "LRU"),  [refs, frames]);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Card>
        <SectionTitle>Deadlocks – Guided Lab & Quiz</SectionTitle>
        <DeadlockSimulatorPage />
      </Card>

      <Row>
        <Card>
          <SectionTitle>Scheduling – FCFS vs Round Robin</SectionTitle>
          <div style={{ display: "grid", gap: 8 }}>
            <label>Processes (pid arrival burst)</label>
            <Input value={list} onChange={(e)=> setList(e.target.value)} />
            <label>Quantum</label>
            <Input type="number" value={quantum} onChange={(e)=> setQuantum(Number(e.target.value||2))} />
            <div style={{ display: "grid", gap: 8 }}>
              <div><strong>FCFS</strong></div>
              <Gantt data={fcfsG} />
              <div><strong>Round Robin</strong></div>
              <Gantt data={rrG} />
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle>Memory – Page Replacement (FIFO vs LRU)</SectionTitle>
          <div style={{ display: "grid", gap: 8 }}>
            <label>Reference string</label>
            <Input value={refStr} onChange={(e)=> setRefStr(e.target.value)} />
            <label>Frames</label>
            <Input type="number" value={frames} onChange={(e)=> setFrames(Number(e.target.value||3))} />
            <Mono>{`FIFO faults: ${fifoFaults}\nLRU faults: ${lruFaults}`}</Mono>
          </div>
        </Card>
      </Row>
    </div>
  );
};

export default FunLabPage;
