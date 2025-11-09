// src/MemoryManagerPage.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import styled from "styled-components";

interface MemoryBlock {
  pid: number;
  start: number;
  size: number;
}

interface Fragmentation {
  internal: number;
  external: number;
  freeSpaces: { start: number; size: number }[];
}

const API_BASE = "http://localhost:5000/api";

const MemoryManagerPage: React.FC = () => {
  const [pid, setPid] = useState<number | "">("");
  const [size, setSize] = useState<number | "">("");
  const [strategy, setStrategy] = useState<
    "firstFit" | "bestFit" | "worstFit"
  >("firstFit");
  const [blocks, setBlocks] = useState<MemoryBlock[]>([]);
  const [memorySize, setMemorySize] = useState<number>(256);
  const [fragmentation, setFragmentation] = useState<Fragmentation | null>(
    null
  );
  const [message, setMessage] = useState<string>("");
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Paging simulator state (coupled with memory)
  const [frameCount, setFrameCount] = useState<number>(3);
  const [policy, setPolicy] = useState<"FIFO" | "LRU" | "OPTIMAL">("FIFO");
  const [refStr, setRefStr] = useState<string>("7 0 1 2 0 3 0 4 2 3 0 3 2");
  const [paging, setPaging] = useState<null | {
    mode: string;
    requestedFrames: number | null;
    frameSize: number;
    totalFrames: number;
    reservedFrames: number;
    availableFrames: number;
    framesOverTime: (number|null)[][];
    events: { step: number; page: number; action: string; evicted?: number }[];
    stats: { hits: number; faults: number; faultRate: number };
  }>(null);

  // Voice helper (toggleable)
  const speak = (text: string) => {
    if (!voiceEnabled) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.2;
      window.speechSynthesis.speak(u);
    } catch (e) {
      console.warn("Speech failed:", e);
    }
  };

  const fetchMemoryTable = async () => {
    try {
      const res = await axios.get(`${API_BASE}/memory/table`);
      // backend returns: { memorySize, blocks, fragmentation }
      const data = res.data;
      setBlocks(Array.isArray(data.blocks) ? data.blocks : []);
      setMemorySize(typeof data.memorySize === "number" ? data.memorySize : 256);
      setFragmentation(data.fragmentation ?? null);
      setMessage("");
      console.debug("Memory table:", data);
    } catch (err) {
      console.error("fetchMemoryTable error:", err);
      setMessage("Failed to fetch memory table (see console).");
    }
  };

  useEffect(() => {
    fetchMemoryTable();
    // optional: refresh every 4s
    const id = setInterval(fetchMemoryTable, 4000);
    return () => clearInterval(id);
  }, []);

  // Build ordered segments (blocks + free spaces) so visual bar matches memory layout
  const buildOrderedSegments = () => {
    const segs: { type: "block" | "free"; start: number; size: number; pid?: number }[] =
      [];

    // blocks from backend have start and size
    for (const b of blocks) {
      segs.push({ type: "block", start: b.start, size: b.size, pid: b.pid });
    }

    if (fragmentation?.freeSpaces) {
      for (const f of fragmentation.freeSpaces) {
        segs.push({ type: "free", start: f.start, size: f.size });
      }
    }

    // If nothing returned, show whole free space
    if (segs.length === 0) {
      segs.push({ type: "free", start: 0, size: memorySize });
    }

    segs.sort((a, b) => a.start - b.start);
    return segs;
  };

  const handleAllocate = async () => {
    setMessage("");
    // validation
    if (pid === "" || size === "" || Number(pid) <= 0 || Number(size) <= 0) {
      setMessage("Enter valid PID (>0) and Size (>0).");
      speak("Please enter a valid PID and size greater than zero.");
      return;
    }

    const pidNum = Number(pid);
    const sizeNum = Number(size);

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/memory/allocate`, {
        pid: pidNum,
        size: sizeNum,
        strategy,
      });
      console.debug("allocate response:", res.data);
      setMessage(res.data.msg || "Allocated");
      speak(`Allocated process ${pidNum} of size ${sizeNum} using ${strategy}`);
      await fetchMemoryTable();
    } catch (err: any) {
      console.error("allocate error:", err);
      // show backend message if present
      const backendMsg =
        err?.response?.data?.error || err?.response?.data?.msg || err.message;
      setMessage(String(backendMsg || "Allocation failed — see console"));
      speak(String(backendMsg || "Allocation failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleFree = async (pidToFree: number) => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/memory/free`, { pid: pidToFree });
      setMessage(res.data.msg || "Freed");
      speak(`Freed memory of process ${pidToFree}`);
      await fetchMemoryTable();
    } catch (err: any) {
      console.error("free error:", err);
      const backendMsg = err?.response?.data?.error || err?.message;
      setMessage(String(backendMsg || "Free failed"));
      speak(String(backendMsg || "Free failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleCompact = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/memory/compact`);
      setMessage(res.data.msg || "Compacted");
      speak("Memory compacted successfully");
      await fetchMemoryTable();
    } catch (err: any) {
      console.error("compact error:", err);
      setMessage("Compaction failed");
      speak("Compaction failed");
    } finally {
      setLoading(false);
    }
  };

  const segments = buildOrderedSegments();

  return (
    <Container>
      <Header>
        <h2>Memory Manager</h2>
        <Intro>
          Simulate memory allocation using First/Best/Worst Fit. Use PID &amp; Size
          to allocate and free blocks. If allocation fails, check message and
          browser console (network / backend response).
        </Intro>
      </Header>

      <VoiceToggle>
        <label>
          <input
            type="checkbox"
            checked={voiceEnabled}
            onChange={() => setVoiceEnabled((s) => !s)}
          />{" "}
          Enable voice narration
        </label>
      </VoiceToggle>

      <Form>
        <InputGroup>
          <label>PID:</label>
          <input
            type="number"
            value={pid}
            onChange={(e) => setPid(e.target.value === "" ? "" : Number(e.target.value))}
            min={0}
          />
        </InputGroup>

        <InputGroup>
          <label>Size:</label>
          <input
            type="number"
            value={size}
            onChange={(e) => setSize(e.target.value === "" ? "" : Number(e.target.value))}
            min={0}
          />
        </InputGroup>

        <InputGroup>
          <label>Strategy:</label>
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value as any)}
          >
            <option value="firstFit">First Fit</option>
            <option value="bestFit">Best Fit</option>
            <option value="worstFit">Worst Fit</option>
          </select>
        </InputGroup>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Button onClick={handleAllocate} disabled={loading}>
            {loading ? "Working…" : "Allocate Memory"}
          </Button>
          <Button onClick={handleCompact} disabled={loading}>
            Compact Memory
          </Button>
          <SmallNote>Memory total: {memorySize}</SmallNote>
        </div>
      </Form>

      {message && <Message role="status">{message}</Message>}

      {/* Visual ordered memory bar */}
      <MemoryBar aria-hidden>
        {segments.map((seg, i) => {
          const percent = memorySize > 0 ? (seg.size / memorySize) * 100 : 0;
          const key = `${seg.start}-${i}`;
          const showText = percent >= 8; // hide labels on very narrow segments
          const showCompact = percent >= 8 && percent < 15; // compact label for mid-small
          if (seg.type === "block") {
            return (
              <MemorySegment
                key={key}
                size={percent}
                allocated
                title={`PID ${seg.pid} — size ${seg.size}, start ${seg.start}`}
              >
                {showText && (
                  <SegmentText data-compact={showCompact ? "1" : undefined}>
                    {showCompact ? `P${seg.pid}` : `P${seg.pid} (${seg.size})`}
                  </SegmentText>
                )}
              </MemorySegment>
            );
          } else {
            return (
              <MemorySegment
                key={key}
                size={percent}
                allocated={false}
                title={`Free — size ${seg.size}, start ${seg.start}`}
              >
                {showText && (
                  <SegmentTextFree data-compact={showCompact ? "1" : undefined}>
                    {showCompact ? `Free` : `Free (${seg.size})`}
                  </SegmentTextFree>
                )}
              </MemorySegment>
            );
          }
        })}
      </MemoryBar>

      {/* Memory table */}
      <Table>
        <thead>
          <tr>
            <th>PID</th>
            <th>Start</th>
            <th>Size</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {blocks.length === 0 ? (
            <tr>
              <td colSpan={4}>No allocated blocks</td>
            </tr>
          ) : (
            blocks.map((block) => (
              <tr key={block.pid}>
                <td>P{block.pid}</td>
                <td>{block.start}</td>
                <td>{block.size}</td>
                <td>
                  <Button onClick={() => handleFree(block.pid)} disabled={loading}>
                    Free
                  </Button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      {fragmentation && (
        <FragmentationInfo>
          <p>Memory Size: {memorySize}</p>
          <p>Internal Fragmentation: {fragmentation.internal}</p>
          <p>External Fragmentation: {fragmentation.external}</p>
          <p>
            Free Spaces:{" "}
            {fragmentation.freeSpaces
              .map((f) => `[Start: ${f.start}, Size: ${f.size}]`)
              .join(", ")}
          </p>
        </FragmentationInfo>
      )}

      {/* Paging Simulator (coupled) */}
      <Card>
        <SectionTitle>Paging (Coupled with Allocation)</SectionTitle>
        <Form>
          <InputGroup>
            <label>Frames</label>
            <input
              type="number"
              min={1}
              value={frameCount}
              onChange={(e) => setFrameCount(Math.max(1, Number(e.target.value)))}
            />
          </InputGroup>
          <InputGroup>
            <label>Policy</label>
            <select value={policy} onChange={(e) => setPolicy(e.target.value as any)}>
              <option value="FIFO">FIFO</option>
              <option value="LRU">LRU</option>
              <option value="OPTIMAL">Optimal</option>
            </select>
          </InputGroup>
          <InputGroup style={{ minWidth: 320 }}>
            <label>Reference string</label>
            <input
              type="text"
              value={refStr}
              onChange={(e) => setRefStr(e.target.value)}
              placeholder="e.g. 7 0 1 2 0 3 0 4"
            />
          </InputGroup>
          <Button
            onClick={async () => {
              try {
                const refs = refStr
                  .split(/[\s,]+/)
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((t) => Number(t))
                  .filter((n) => Number.isFinite(n));
                if (refs.length === 0) {
                  setMessage("Enter a valid reference string");
                  return;
                }
                setLoading(true);
                const res = await axios.post(`${API_BASE}/memory/paging/simulate`, {
                  frames: frameCount,
                  policy,
                  refs,
                });
                setPaging(res.data);
                setMessage("");
              } catch (err: any) {
                setPaging(null);
                setMessage(err?.response?.data?.error || "Paging simulation failed");
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            {loading ? "Simulating…" : "Simulate Paging"}
          </Button>
        </Form>

        {paging && (
          <div style={{ display: "grid", gap: 12 }}>
            <SmallNote>
              Mode: {paging.mode} | Requested: {paging.requestedFrames ?? "-"} | Available used: {paging.availableFrames}
            </SmallNote>
            <SmallNote>
              Hits: {paging.stats.hits} | Faults: {paging.stats.faults} | Fault rate: {paging.stats.faultRate}
            </SmallNote>

            {/* Timeline grid */}
            <PagingGrid
              role="table"
              aria-label="Paging timeline"
              style={{ gridTemplateColumns: `120px repeat(${paging.framesOverTime.length}, 80px)` }}
            >
              {/* Header */}
              <div className="pg-cell pg-head">Frame\\Step</div>
              {paging.framesOverTime.map((_, step) => (
                <div key={`h-${step}`} className="pg-cell pg-head">{step + 1}</div>
              ))}

              {/* Rows per frame */}
              {paging.framesOverTime.length > 0 &&
                [...Array(paging.availableFrames)].map((_, r) => (
                  <React.Fragment key={`r-${r}`}>
                    <div className="pg-cell pg-sticky">F{r}</div>
                    {paging.framesOverTime.map((snapshot, c) => (
                      <div key={`c-${r}-${c}`} className="pg-cell">
                        {snapshot[r] === null ? "" : `P${snapshot[r]}`}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
            </PagingGrid>

            {/* Event badges per step */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {paging.events.map((ev, i) => (
                <EventBadge key={i} data-type={ev.action}>
                  {ev.action.toUpperCase()} p{ev.page}
                  {ev.evicted !== undefined ? ` (evict p${ev.evicted})` : ""}
                  <small style={{ marginLeft: 6, opacity: 0.7 }}>@{ev.step + 1}</small>
                </EventBadge>
              ))}
            </div>
          </div>
        )}
      </Card>
    </Container>
  );
};

export default MemoryManagerPage;

/* Styled Components */
const Container = styled.div`
  padding: 1.4rem;
`;

const Header = styled.div`
  margin-bottom: 0.6rem;
`;

const Intro = styled.p`
  margin-top: 0.25rem;
  color: #374151; /* darker text */
  font-size: 0.95rem;
  max-width: 800px;
`;

const VoiceToggle = styled.div`
  margin-bottom: 0.6rem;
  font-size: 0.95rem;
`;

const Form = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 0.75rem;
  align-items: end;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  label {
    font-weight: 600;
    margin-bottom: 0.25rem;
    color: #1f2937; /* darker labels */
  }
  input,
  select {
    padding: 0.45rem 0.6rem;
    border-radius: 6px;
    border: 1px solid #bfbfbf;
    min-width: 120px;
    color: #111827; /* darker input text */
    background: #ffffff;
  }
`;

const Button = styled.button`
  background: #84a98c;
  border: none;
  color: white;
  padding: 0.45rem 0.9rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  &:hover {
    background: #52796f;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SmallNote = styled.span`
  color: #1f2937; /* darker */
  font-size: 0.95rem;
`;

const MemoryBar = styled.div`
  display: flex;
  height: 48px;
  margin: 12px 0;
  border: 2px solid #354f52;
  border-radius: 8px;
  overflow: hidden;
  background: #f3f3f3;
`;

const MemorySegment = styled.div<{ size: number; allocated?: boolean }>`
  flex: 0 0 ${({ size }) => size}%;
  min-width: 4px; /* keep tiny segments visible */
  background: ${({ allocated }) => (allocated ? "#2f855a" : "#e6e6e6")}; /* darker green */
  border-right: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.1); /* clearer edges */
  outline: ${({ allocated }) => (allocated ? "1px solid #256f4d" : "none")}; /* better edge */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  box-sizing: border-box;
  color: ${({ allocated }) => (allocated ? "#ffffff" : "#1f2937")};
  font-weight: 700;
  font-size: 0.85rem;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const SegmentText = styled.span`
  font-size: 0.82rem;
  line-height: 1;
  text-shadow: 0 1px 1px rgba(0,0,0,0.35); /* improve readability on green */
  &[data-compact="1"] {
    font-size: 0.8rem;
  }
`;

const SegmentTextFree = styled.span`
  font-size: 0.82rem;
  color: #333;
  text-shadow: 0 1px 1px rgba(255,255,255,0.35);
  &[data-compact="1"] {
    font-size: 0.8rem;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  th,
  td {
    border: 1px solid #ddd;
    padding: 0.5rem;
    text-align: center;
    color: #1f2937; /* darker table text */
  }
  th {
    background: #354f52;
    color: white;
  }
`;

const Message = styled.p`
  margin: 0.6rem 0;
  font-weight: 600;
  color: #b02a2a;
`;

const FragmentationInfo = styled.div`
  margin-top: 0.8rem;
  p {
    margin: 0.2rem 0;
    color: #1f2937; /* darker info text */
  }
`;

// Shared UI pieces to match look-and-feel
const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
  margin-top: 0.75rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  color: #354f52;
  margin-bottom: 1rem;
`;

// Paging grid and badges
const PagingGrid = styled.div`
  display: grid;
  gap: 4px;
  overflow-x: auto;
  padding-bottom: 6px;

  .pg-cell {
    border: 1px solid #d1d5db;
    background: #ffffff;
    color: #1f2937;
    font-size: 0.9rem;
    min-width: 60px;
    min-height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .pg-head {
    background: #354f52;
    color: #ffffff;
    font-weight: 600;
  }
  .pg-sticky {
    background: #eef2f7;
    font-weight: 600;
  }
`;

const EventBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 9999px;
  padding: 4px 10px;
  font-size: 0.85rem;
  color: #111827;
  background: #e5e7eb;
  border: 1px solid #d1d5db;

  &[data-type="hit"] {
    background: #def7ec;
    border-color: #84e1bc;
    color: #03543f;
  }
  &[data-type="fault"] {
    background: #fde8e8;
    border-color: #f8b4b4;
    color: #9b1c1c;
  }
  &[data-type="in"] {
    background: #e1effe;
    border-color: #a4cafe;
    color: #1e429f;
  }
  &[data-type="out"] {
    background: #fffbea;
    border-color: #fce588;
    color: #723b13;
  }
`;
