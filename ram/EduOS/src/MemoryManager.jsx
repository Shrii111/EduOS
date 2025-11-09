import React, { useState, useEffect } from "react";
import axios from "axios";

// This is a mock API service. In a real application, this would be your Node.js backend URL.
const API_BASE_URL = "http://localhost:5000/api";

/**
 * @typedef {object} Process
 * @property {number} id
 * @property {number} arrival
 * @property {number} burst
 * @property {number} size - Add a size field for memory allocation
 * @property {number} [completion]
 * @property {number} [tat]
 * @property {number} [wt]
 * @property {number} [rt]
 */

/**
 * @typedef {object} MemoryBlock
 * @property {string} id
 * @property {number} size
 * @property {'free'|'allocated'} status
 */

const MemoryManagerApp = () => {
  // Frontend State
  const [numProcesses, setNumProcesses] = useState(0);
  const [processes, setProcesses] = useState([]);
  const [memorySize, setMemorySize] = useState(0);
  const [allocationAlgorithm, setAllocationAlgorithm] = useState('first-fit');
  const [memoryTable, setMemoryTable] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [memoryTableLoading, setMemoryTableLoading] = useState(false);

  // Function to fetch the memory table from the backend
  const fetchMemoryTable = async () => {
    try {
      setMemoryTableLoading(true);
      const res = await axios.get(`${API_BASE_URL}/memory/table`);
      setMemoryTable(res.data.table);
      setMessage("Memory table fetched successfully.");
    } catch (err) {
      console.error("API Error:", err);
      setMessage("Failed to fetch memory table from backend.");
    } finally {
      setMemoryTableLoading(false);
    }
  };

  // Create process input fields
  const handleCreateProcesses = () => {
    const newProcesses = Array.from({ length: numProcesses }, (_, i) => ({
      id: i + 1,
      arrival: 0,
      burst: 0,
      size: 0,
    }));
    setProcesses(newProcesses);
  };

  // Handle changes to process inputs
  const handleInputChange = (id, field, value) => {
    setProcesses((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  // Handle form submission to configure memory
  const handleConfigureMemory = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/memory/configure`, {
        totalSize: memorySize,
        algorithm: allocationAlgorithm,
      });
      setMessage(res.data.message || "Memory configured successfully.");
      await fetchMemoryTable(); // Refresh memory table
    } catch (err) {
      console.error("API Error:", err);
      setMessage("Failed to configure memory. Check backend server.");
    } finally {
      setLoading(false);
    }
  };

  // Handle allocation of all processes
  const handleAllocateAllProcesses = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/memory/allocate`, { processes });
      setMessage(res.data.message || "Processes allocated successfully.");
      await fetchMemoryTable(); // Refresh memory table
    } catch (err) {
      console.error("API Error:", err);
      setMessage("Failed to allocate processes. Check backend for issues.");
    } finally {
      setLoading(false);
    }
  };

  // Reset memory
  const handleResetMemory = async () => {
    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/memory/reset`);
      setMessage("Memory has been reset.");
      await fetchMemoryTable(); // Refresh memory table
    } catch (err) {
      console.error("API Error:", err);
      setMessage("Failed to reset memory.");
    } finally {
      setLoading(false);
    }
  };

  // Defragment memory
  const handleDefragmentMemory = async () => {
    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/memory/defragment`);
      setMessage("Memory defragmented.");
      await fetchMemoryTable(); // Refresh memory table
    } catch (err) {
      console.error("API Error:", err);
      setMessage("Failed to defragment memory.");
    } finally {
      setLoading(false);
    }
  };

  // Compact memory
  const handleCompactMemory = async () => {
    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/memory/compact`);
      setMessage("Memory compacted.");
      await fetchMemoryTable(); // Refresh memory table
    } catch (err) {
      console.error("API Error:", err);
      setMessage("Failed to compact memory.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch memory table on initial load
  useEffect(() => {
    fetchMemoryTable();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
      {/* Container for the app */}
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Memory Manager
        </h1>

        {/* Message and loading status */}
        {loading && <div className="text-blue-500 text-center mb-4">Processing...</div>}
        {message && (
          <div className="p-4 mb-4 text-sm text-green-700 bg-green-100 rounded-lg">
            {message}
          </div>
        )}

        {/* Configuration Section */}
        <section className="mb-8 p-6 bg-gray-50 rounded-lg">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Configuration</h2>
          <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0 items-center">
            <div className="flex-1 w-full">
              <label className="block text-gray-600 mb-1">Total Memory Size (KB):</label>
              <input
                type="number"
                value={memorySize}
                onChange={(e) => setMemorySize(Number(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-gray-600 mb-1">Allocation Algorithm:</label>
              <select
                value={allocationAlgorithm}
                onChange={(e) => setAllocationAlgorithm(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="first-fit">First Fit</option>
                <option value="best-fit">Best Fit</option>
                <option value="worst-fit">Worst Fit</option>
              </select>
            </div>
            <button
              onClick={handleConfigureMemory}
              className="mt-6 md:mt-0 px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Configure Memory
            </button>
          </div>
        </section>

        {/* Process Input Section */}
        <section className="mb-8 p-6 bg-gray-50 rounded-lg">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Define Processes</h2>
          <div className="flex items-center space-x-4 mb-4">
            <label className="block text-gray-600">Number of Processes:</label>
            <input
              type="number"
              value={numProcesses}
              onChange={(e) => setNumProcesses(Number(e.target.value))}
              className="w-20 p-2 border border-gray-300 rounded-lg"
            />
            <button
              onClick={handleCreateProcesses}
              className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
            >
              Create Process Fields
            </button>
          </div>

          {processes.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                <thead>
                  <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
                    <th className="py-3 px-6">Process</th>
                    <th className="py-3 px-6">Arrival Time (ms)</th>
                    <th className="py-3 px-6">Burst Time (ms)</th>
                    <th className="py-3 px-6">Memory Size (KB)</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 text-sm font-light">
                  {processes.map((p) => (
                    <tr key={p.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-6 whitespace-nowrap">P{p.id}</td>
                      <td className="py-3 px-6">
                        <input
                          type="number"
                          value={p.arrival}
                          onChange={(e) => handleInputChange(p.id, "arrival", Number(e.target.value))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-6">
                        <input
                          type="number"
                          value={p.burst}
                          onChange={(e) => handleInputChange(p.id, "burst", Number(e.target.value))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-6">
                        <input
                          type="number"
                          value={p.size}
                          onChange={(e) => handleInputChange(p.id, "size", Number(e.target.value))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 flex space-x-4">
                <button
                  onClick={handleAllocateAllProcesses}
                  className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Allocate Processes
                </button>
                <button
                  onClick={handleResetMemory}
                  className="px-6 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors"
                >
                  Reset Memory
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Memory Table Section */}
        <section className="mb-8 p-6 bg-gray-50 rounded-lg">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Memory Visualization</h2>
          <div className="flex space-x-4 mb-4">
            <button
              onClick={handleDefragmentMemory}
              className="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-colors"
            >
              Defragment
            </button>
            <button
              onClick={handleCompactMemory}
              className="px-6 py-2 bg-pink-600 text-white font-bold rounded-lg hover:bg-pink-700 transition-colors"
            >
              Compact
            </button>
            <button
              onClick={fetchMemoryTable}
              className="px-6 py-2 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700 transition-colors"
            >
              Refresh Table
            </button>
          </div>
          {memoryTableLoading ? (
            <div className="text-center text-gray-500">Loading memory table...</div>
          ) : memoryTable.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                <thead>
                  <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
                    <th className="py-3 px-6">Block ID</th>
                    <th className="py-3 px-6">Size (KB)</th>
                    <th className="py-3 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 text-sm font-light">
                  {memoryTable.map((block, index) => (
                    <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-6 whitespace-nowrap">{block.id}</td>
                      <td className="py-3 px-6">{block.size} KB</td>
                      <td className="py-3 px-6">
                        <span className={`py-1 px-3 rounded-full text-xs font-semibold ${block.status === 'allocated' ? 'bg-red-200 text-red-600' : 'bg-green-200 text-green-600'}`}>
                          {block.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center text-gray-500">
              No memory table available. Configure memory first.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default MemoryManagerApp;
