// Dashboard.tsx
import React, { useState, useRef, useEffect } from "react";
import styled from "styled-components";
import WelcomePage from "./WelcomePage";
import ProcessManagerPage from "./ProcessManager"; // ✅ Fixed to existing file
import MemoryManagerPage from "./MemoryManagerPage"; // Already present
import DeadlockSimulatorPage from "./DeadlockSimulatorPage";
import FileManagerPage from "./FileManagerPage";
import FunQuizPage from "./FunQuizPage";
import ExecutionLogPage from "./ExecutionLogPage";

const Dashboard: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState<string>("welcome");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const helpRef = useRef<HTMLDivElement>(null);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) {
        setShowHelp(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <Container className={darkMode ? "dark" : ""}>
      {/* Sidebar */}
      <Sidebar style={{ width: sidebarOpen ? "220px" : "70px" }}>
        <Logo>{sidebarOpen ? "EduOS" : "🖥️"}</Logo>
        <Nav>
          {[
            { key: "welcome", label: "Welcome", icon: "🏠" },
            { key: "process-manager", label: "Process Manager", icon: "⚙️" },
            { key: "memory-manager", label: "Memory Manager", icon: "💾" },
            { key: "file-system", label: "File System", icon: "📂" },
            { key: "deadlock-manager", label: "Deadlock Manager", icon: "⛔" },
            { key: "fun-quiz", label: "Fun Quiz", icon: "🎯" },
            { key: "execution-log", label: "Execution Log", icon: "📜" },
          ].map(({ key, label, icon }) => (
            <NavItem
              key={key}
              active={activeMenu === key}
              onClick={() => setActiveMenu(key)}
            >
              {sidebarOpen ? label : icon}
            </NavItem>
          ))}
        </Nav>
        <SidebarToggle onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? "«" : "»"}
        </SidebarToggle>
      </Sidebar>

      {/* Main Area */}
      <Main>
        <TopNavbar>
          <AppTitle>EduOS – Mini OS Simulator</AppTitle>
          <NavbarActions>
            <ToggleButton onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? "🌙 Dark" : "☀️ Light"}
            </ToggleButton>
            <HelpButton onClick={() => setShowHelp(true)}>❓ Help/About</HelpButton>
            
            {/* Help/About Modal */}
            {showHelp && (
              <ModalOverlay>
                <ModalContent ref={helpRef}>
                  <ModalHeader>
                    <h2>About EduOS</h2>
                    <CloseButton onClick={() => setShowHelp(false)}>×</CloseButton>
                  </ModalHeader>
                  <ModalBody>
                    <p>EduOS is a Mini OS Simulator designed to help students learn about operating system concepts in an interactive way.</p>
                    
                    <h3>Features:</h3>
                    <ul>
                      <li>Process Management</li>
                      <li>Memory Management</li>
                      <li>File System Simulation</li>
                      <li>Deadlock Simulation</li>
                      <li>Interactive Quizzes</li>
                    </ul>

                    <h3>Getting Started</h3>
                    <FAQItem>
                      <FAQQuestion>How do I navigate between different sections?</FAQQuestion>
                      <FAQAnswer>
                        The left sidebar contains all the main sections of EduOS. Each icon represents a different OS module. Click on any icon to switch to that section. The active section is highlighted. You can collapse the sidebar by clicking the '«' button at the bottom to get more screen space. The top navigation bar shows your current location and provides access to theme settings and this help section.
                      </FAQAnswer>
                    </FAQItem>

                    <FAQItem>
                      <FAQQuestion>How do I use the Process Manager?</FAQQuestion>
                      <FAQAnswer>
                        The Process Manager simulates how an operating system manages processes. You can:
                        <ul>
                          <li>Create new processes with different priorities</li>
                          <li>View process states (New, Ready, Running, Waiting, Terminated)</li>
                          <li>Simulate CPU scheduling algorithms (FCFS, SJF, Priority, Round Robin)</li>
                          <li>View process control blocks (PCBs) and their details</li>
                          <li>Simulate context switching and process synchronization</li>
                        </ul>
                        Use the control panel to add processes, adjust simulation speed, and visualize the process lifecycle.
                      </FAQAnswer>
                    </FAQItem>

                    <FAQItem>
                      <FAQQuestion>What can I do in the Memory Manager?</FAQQuestion>
                      <FAQAnswer>
                        The Memory Manager demonstrates different memory allocation strategies and their impact on system performance. Features include:
                        <ul>
                          <li>Visual representation of memory allocation (First Fit, Best Fit, Worst Fit)</li>
                          <li>Simulation of memory fragmentation (internal and external)</li>
                          <li>Page replacement algorithm visualization (FIFO, LRU, Optimal)</li>
                          <li>Virtual memory simulation with demand paging</li>
                          <li>Memory allocation/deallocation in real-time</li>
                        </ul>
                        The color-coded blocks help you visualize memory usage patterns and efficiency of different algorithms.
                      </FAQAnswer>
                    </FAQItem>

                    <FAQItem>
                      <FAQQuestion>How does the File System work?</FAQQuestion>
                      <FAQAnswer>
                        The File System simulator provides a hands-on way to understand file management in operating systems. You can:
                        <ul>
                          <li>Create, read, update, and delete files and directories</li>
                          <li>Set and modify file permissions (read, write, execute)</li>
                          <li>Navigate through the directory structure</li>
                          <li>View file allocation methods (Contiguous, Linked, Indexed)</li>
                          <li>Simulate disk space management</li>
                          <li>Understand inode structures and file metadata</li>
                        </ul>
                        The visual representation shows how files are stored and organized on disk.
                      </FAQAnswer>
                    </FAQItem>

                    <FAQItem>
                      <FAQQuestion>What is the Deadlock Simulator for?</FAQQuestion>
                      <FAQAnswer>
                        The Deadlock Simulator helps you understand deadlock conditions and prevention strategies. It allows you to:
                        <ul>
                          <li>Simulate the four necessary conditions for deadlock (Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait)</li>
                          <li>Visualize resource allocation graphs</li>
                          <li>Test different deadlock prevention and avoidance algorithms</li>
                          <li>Simulate the Banker's algorithm for deadlock avoidance</li>
                          <li>See how different resource allocation strategies affect system deadlocks</li>
                        </ul>
                        The simulator provides step-by-step visualization of how deadlocks can occur and be resolved.
                      </FAQAnswer>
                    </FAQItem>

                    <FAQItem>
                      <FAQQuestion>How do I use the Interactive Quizzes?</FAQQuestion>
                      <FAQAnswer>
                        The Interactive Quizzes help reinforce your understanding of operating system concepts. Features include:
                        <ul>
                          <li>Multiple-choice questions on various OS topics</li>
                          <li>Immediate feedback on answers</li>
                          <li>Detailed explanations for each question</li>
                          <li>Progress tracking and scoring</li>
                          <li>Topics covering all major OS concepts including processes, memory, file systems, and more</li>
                        </ul>
                        The quizzes adapt to your knowledge level and provide recommendations for areas that need more focus.
                      </FAQAnswer>
                    </FAQItem>

                    <h3>Developed By:</h3>
                    <p>Shristi Bora, Anshuman Dhami, Sanjana, Kiran</p>
                    <p>Version 1.0.0</p>
                  </ModalBody>
                </ModalContent>
              </ModalOverlay>
            )}
          </NavbarActions>
        </TopNavbar>

        {/* Content Section */}
        <Content>
          {activeMenu === "welcome" && <WelcomePage />}

          {activeMenu === "process-manager" && (
            <Section>
              <SectionTitle>Process Manager</SectionTitle>
              <ProcessManagerPage /> {/* ✅ Added Process Manager Page */}
            </Section>
          )}

          {activeMenu === "memory-manager" && (
            <Section>
              <SectionTitle>Memory Manager</SectionTitle>
              <MemoryManagerPage />
            </Section>
          )}

          {activeMenu === "file-system" && (
            <Section>
              <SectionTitle>File System</SectionTitle>
              <FileManagerPage />
            </Section>
          )}

          {activeMenu === "deadlock-manager" && (
            <Section>
              <SectionTitle>Deadlock Manager</SectionTitle>
              <DeadlockSimulatorPage />
            </Section>
          )}

          {activeMenu === "fun-quiz" && (
            <Section>
              <SectionTitle>Fun Quiz</SectionTitle>
              <FunQuizPage />
            </Section>
          )}

          {activeMenu === "execution-log" && (
            <Section style={{ padding: 0, overflow: 'hidden' }}>
              <ExecutionLogPage />
            </Section>
          )}
        </Content>
      </Main>
    </Container>
  );
};

/* ---------------- Styled Components ---------------- */
const Container = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #0d0d0d, #1a1a2e);
  color: #e0e0e0;
  &.dark {
    background: #121212;
    color: #e0e0e0;
  }
`;

const Sidebar = styled.aside`
  background: #2f3e46;
  color: #fff;
  display: flex;
  flex-direction: column;
  padding: 2rem 1rem;
  transition: width 0.3s ease;
  position: relative;
`;

const SidebarToggle = styled.button`
  position: absolute;
  bottom: 20px;
  right: -15px;
  background: #52796f;
  border: none;
  color: #fff;
  padding: 0.3rem 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.2rem;
`;

const Logo = styled.h1`
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 3rem;
  text-align: center;
  color: #84a98c;
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

interface NavItemProps {
  active: boolean;
}
const NavItem = styled.button<NavItemProps>`
  background: ${({ active }) => (active ? "#84a98c" : "transparent")};
  border: none;
  color: ${({ active }) => (active ? "#fff" : "#cfd8dc")};
  font-size: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  text-align: left;
  cursor: pointer;
`;

const Main = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 2rem 3rem;
  overflow-y: auto;
  width: 100%;
`;

const TopNavbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #354f52;
  color: #fff;
  padding: 1rem 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
`;

const AppTitle = styled.h1`
  font-size: 1.4rem;
  font-weight: 600;
`;

const NavbarActions = styled.div`
  display: flex;
  gap: 1rem;
`;

const ToggleButton = styled.button`
  background: #52796f;
  border: none;
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 6px;
`;

const HelpButton = styled.button`
  background: #84a98c;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
  margin-left: 10px;

  &:hover {
    background: #6b8c7d;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: ${({ theme }) => theme === 'dark' ? '#2d3436' : 'white'};
  padding: 2rem;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  color: ${({ theme }) => theme === 'dark' ? 'white' : '#333'};
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;

  h2 {
    margin: 0;
    color: #84a98c;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  padding: 0 0.5rem;
  
  &:hover {
    color: #333;
  }
`;

const ModalBody = styled.div`
  line-height: 1.6;
  
  h3 {
    color: #84a98c;
    margin-top: 1.5rem;
    margin-bottom: 0.5rem;
    font-size: 1.2rem;
  }
  
  ul, ol {
    padding-left: 1.5rem;
    margin: 0.5rem 0 1.5rem 0;
  }
  
  li {
    margin-bottom: 0.5rem;
  }
  
  p {
    margin: 0.75rem 0;
  }
`;

const FAQItem = styled.div`
  margin: 1.25rem 0;
  border-left: 3px solid #84a98c;
  padding-left: 1rem;
`;

const FAQQuestion = styled.div`
  font-weight: 600;
  color: #2f3e46;
  margin-bottom: 0.5rem;
  font-size: 1.05rem;
`;

const FAQAnswer = styled.div`
  color: #354f52;
  font-size: 0.95rem;
  line-height: 1.5;
`;

const Section = styled.section`
  background: #fff;
  padding: 1.5rem 2rem;
  border-radius: 12px;
  margin-top: 2rem;
`;

const SectionTitle = styled.h3`
  margin-bottom: 1rem;
  color: #354f52;
`;

const Content = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

export default Dashboard;





