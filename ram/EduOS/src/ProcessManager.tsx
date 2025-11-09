import React, { useEffect, useState } from "react";
import axios from "axios";
import styled from "styled-components";

interface Process {
  pid: number;
  arrival: number;
  burst: number;
  priority: number;
}

const ProcessManagerPage: React.FC = () => {
  const [arrival, setArrival] = useState<number>(0);
  const [burst, setBurst] = useState<number>(0);
  const [priority, setPriority] = useState<number>(1);
  const [processes, setProcesses] = useState<Process[]>([]);
  const [message, setMessage] = useState<string>("");
  const [algorithm, setAlgorithm] = useState<string>("FCFS");
  const [quantum, setQuantum] = useState<number>(2);
  const [result, setResult] = useState<any>(null);

  // Fetch all processes
  const fetchProcesses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/process/list");
      setProcesses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProcesses();
  }, []);

  // Add new process
  const handleAddProcess = async () => {
    if (burst <= 0) {
      setMessage("⚠️ Please enter valid burst time");
      return;
    }
    try {
      const res = await axios.post("http://localhost:5000/api/process/add", {
        arrival,
        burst,
        priority,
      });
      setMessage(res.data.msg);
      setBurst(0);
      fetchProcesses();
    } catch (err: any) {
      setMessage(err.response?.data?.error || "❌ Failed to add process");
    }
  };

  // Clear all processes
  const handleClear = async () => {
    try {
      const res = await axios.delete("http://localhost:5000/api/process/clear");
      setMessage(res.data.msg);
      setProcesses([]);
    } catch (err: any) {
      setMessage(err.response?.data?.error || "❌ Failed to clear processes");
    }
  };

  // Run selected scheduling algorithm
  const handleRunScheduler = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/process/run", {
        algorithm,
        quantum,
      });
      setMessage(`✅ ${algorithm} executed successfully`);
      setResult(res.data);
    } catch (err: any) {
      setMessage(err.response?.data?.error || "❌ Failed to run scheduler");
    }
  };

  return (
    <Container>
      <Header>
        <h2>Process Manager</h2>
        <AlgorithmSelect
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
        >
          <option value="FCFS">FCFS (First Come First Serve)</option>
          <option value="SJF">SJF (Shortest Job First)</option>
          <option value="PRIORITY">Priority Scheduling</option>
          <option value="RR">Round Robin</option>
        </AlgorithmSelect>
      </Header>

      <Card>
        <SectionTitle>Add New Process</SectionTitle>
        <Form>
          <InputGroup>
            <label>Arrival Time</label>
            <input
              type="number"
              value={arrival}
              onChange={(e) => setArrival(Number(e.target.value))}
            />
          </InputGroup>

          <InputGroup>
            <label>Burst Time</label>
            <input
              type="number"
              value={burst}
              onChange={(e) => setBurst(Number(e.target.value))}
            />
          </InputGroup>

          <InputGroup>
            <label>Priority</label>
            <input
              type="number"
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
            />
          </InputGroup>

          <Button onClick={handleAddProcess}>Add Process</Button>
          <Button onClick={handleClear}>Clear All</Button>
        </Form>
      </Card>

      {message && <Message>{message}</Message>}

      <Card>
        <SectionTitle>Active Processes</SectionTitle>
        <Table>
          <thead>
            <tr>
              <th>PID</th>
              <th>Arrival</th>
              <th>Burst</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((proc) => (
              <tr key={proc.pid}>
                <td>{proc.pid}</td>
                <td>{proc.arrival}</td>
                <td>{proc.burst}</td>
                <td>{proc.priority}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <RunSection>
          {algorithm === "RR" && (
            <InputGroup>
              <label>Quantum</label>
              <input
                type="number"
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
              />
            </InputGroup>
          )}
          <Button onClick={handleRunScheduler}>Run Scheduler</Button>
        </RunSection>
      </Card>

      {result && (
        <Card>
          <SectionTitle>Results</SectionTitle>
          <Table>
            <thead>
              <tr>
                <th>PID</th>
                <th>Arrival</th>
                <th>Burst</th>
                <th>Start</th>
                <th>Completion</th>
                <th>Turnaround</th>
                <th>Waiting</th>
              </tr>
            </thead>
            <tbody>
              {result.processes?.map((p: any, idx: number) => (
                <tr key={idx}>
                  <td>{p.pid}</td>
                  <td>{p.arrivalTime}</td>
                  <td>{p.burstTime}</td>
                  <td>{p.startTime}</td>
                  <td>{p.completionTime}</td>
                  <td>{p.turnaroundTime}</td>
                  <td>{p.waitingTime}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} style={{ textAlign: "right", fontWeight: 600 }}>Averages</td>
                <td>{result.avgTAT}</td>
                <td>{result.avgWT}</td>
              </tr>
            </tfoot>
          </Table>

          <GanttBox>
            <GanttHeader>
              <h4>Gantt Chart</h4>
              {algorithm === "RR" && (
                <Note>Round Robin shown as overall durations per process</Note>
              )}
            </GanttHeader>

            {(() => {
              const items = (result.processes || []).map((p: any) => ({
                pid: p.pid,
                start: p.startTime ?? 0,
                end: (p.completionTime ?? 0),
              }));
              if (items.length === 0) return <p>No data</p>;
              const minStart = Math.min(...items.map((i: any) => i.start));
              const maxEnd = Math.max(...items.map((i: any) => i.end));
              const total = Math.max(1, maxEnd - minStart);
              return (
                <div style={{ display: "grid", gap: 10 }}>
                  {items.map((it: any) => {
                    const left = ((it.start - minStart) / total) * 100;
                    const width = Math.max(1, ((it.end - it.start) / total) * 100);
                    return (
                      <GanttRow key={it.pid}>
                        <RowLabel>P{it.pid}</RowLabel>
                        <RowBar>
                          <GanttBar style={{ left: `${left}%`, width: `${width}%` }}>
                            {it.start}-{it.end}
                          </GanttBar>
                        </RowBar>
                      </GanttRow>
                    );
                  })}
                  <Axis>
                    <span>{minStart}</span>
                    <span>{maxEnd}</span>
                  </Axis>
                </div>
              );
            })()}
          </GanttBox>
        </Card>
      )}
    </Container>
  );
};

export default ProcessManagerPage;

/* ---------------- Styled Components ---------------- */

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #52796f;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  h2 {
    font-size: 1.4rem;
    font-weight: 600;
  }
`;

const AlgorithmSelect = styled.select`
  background: #cad2c5;
  border: none;
  border-radius: 8px;
  padding: 0.5rem;
  font-weight: 500;
  color: #2f3e46;
`;

const Card = styled.div`
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  color: #354f52;
  margin-bottom: 1rem;
`;

const Form = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: flex-end;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  width: 160px;
  label {
    font-weight: 600;
    margin-bottom: 0.3rem;
    color: #1f2937; /* Dark label text for better readability */
  }
  input {
    padding: 0.4rem 0.6rem;
    border-radius: 6px;
    border: 1px solid #ccc;
  }
`;

const Button = styled.button`
  background: #84a98c;
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: 0.3s;
  &:hover {
    background: #52796f;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  th,
  td {
    border: 1px solid #ddd;
    padding: 0.6rem;
    text-align: center;
    color: #1f2937; /* Dark text for readability */
  }
  th {
    background: #354f52;
    color: #ffffff;
  }
  tbody td {
    color: #1f2937; /* Ensure body numbers are dark */
  }
  tfoot td {
    color: #111827; /* Slightly darker for emphasis */
    font-weight: 600;
  }
  tr:nth-child(even) {
    background: #eef2f7; /* Slightly darker zebra stripe */
  }
`;

const Message = styled.p`
  background: #cad2c5;
  color: #2f3e46;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  text-align: center;
`;

const RunSection = styled.div`
  margin-top: 1rem;
  display: flex;
  gap: 1rem;
  align-items: center;
`;

// Gantt styled components
const GanttBox = styled.div`
  margin-top: 1rem;
  display: grid;
  gap: 0.75rem;
`;

const GanttHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  h4 {
    margin: 0;
    color: #354f52;
  }
`;

const Note = styled.span`
  font-size: 0.9rem;
  color: #a67c00;
`;

const GanttRow = styled.div`
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: 0.5rem;
  align-items: center;
`;

const RowLabel = styled.div`
  font-size: 0.9rem;
  color: #2f3e46;
  text-align: right;
`;

const RowBar = styled.div`
  position: relative;
  height: 24px;
  background: #f5f7fa;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #e0e6ed;
`;

const GanttBar = styled.div`
  position: absolute;
  top: 2px;
  bottom: 2px;
  background: #4a90e2;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  border-radius: 4px;
`;

const Axis = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #6b7280;
`;
