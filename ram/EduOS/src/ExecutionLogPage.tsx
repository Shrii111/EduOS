import React, { useState, useEffect, useCallback } from 'react';
import { SystemLogger } from './components/SystemLogger/SystemLogger';

type LogLevel = 'info' | 'warning' | 'error' | 'debug';
type EventType = 'process' | 'memory' | 'file' | 'system';

interface SystemEvent {
  id: string;
  timestamp: number;
  message: string;
  level: LogLevel;
  type: EventType;
  details?: Record<string, unknown>;
}

const generateSampleLogs = (count: number): SystemEvent[] => {
  const levels: LogLevel[] = ['info', 'warning', 'error', 'debug'];
  const types: EventType[] = ['process', 'memory', 'file', 'system'];
  const messages = [
    'Process initialized',
    'Memory allocation complete',
    'File operation successful',
    'System check passed',
    'New process spawned',
    'Memory deallocated',
    'File saved',
    'System update available',
    'Process terminated',
    'Memory usage normal',
  ];

  return Array.from({ length: count }, (_, i) => {
    const type = types[Math.floor(Math.random() * types.length)];
    const level = levels[Math.floor(Math.random() * levels.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    return {
      id: `log-${Date.now()}-${i}`,
      timestamp: Date.now() - (count - i) * 1000, // Stagger timestamps
      message: `${message} [${i + 1}]`,
      level,
      type,
      details: {
        source: type,
        timestamp: new Date().toISOString(),
        ...(type === 'process' && { 
          pid: Math.floor(1000 + Math.random() * 9000),
          status: ['running', 'sleeping', 'idle'][Math.floor(Math.random() * 3)]
        }),
        ...(type === 'memory' && { 
          used: `${Math.floor(20 + Math.random() * 80)}%`,
          total: '16GB',
          free: `${Math.floor(Math.random() * 20)}%`
        }),
        ...(type === 'file' && { 
          path: `/var/log/system/${type}_${Math.floor(Math.random() * 10)}.log`,
          size: `${Math.floor(1 + Math.random() * 1000)}KB`
        }),
        ...(type === 'system' && { 
          uptime: `${Math.floor(Math.random() * 100)}h ${Math.floor(Math.random() * 60)}m`,
          load: Math.random().toFixed(2)
        }),
      },
    };
  }).reverse(); // Newest first
};

export const ExecutionLogPage: React.FC = () => {
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  // Initialize with sample logs
  useEffect(() => {
    setEvents(generateSampleLogs(15));
  }, []);

  // Generate new logs periodically when not paused
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setEvents(prev => {
        const newLogs = generateSampleLogs(1);
        return [...newLogs, ...prev].slice(0, 1000); // Keep last 1000 events
      });
    }, 3000); // New log every 3 seconds

    return () => clearInterval(interval);
  }, [isPaused]);

  const clearLogs = useCallback(() => {
    setEvents([]);
  }, []);

  const handlePauseToggle = useCallback((paused: boolean) => {
    setIsPaused(paused);
  }, []);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h1 className="text-xl font-semibold text-gray-800">Execution Logs</h1>
        <p className="text-sm text-gray-500">
          Monitor system events and activities in real-time
        </p>
      </div>
      
      <div className="flex-1 min-h-0">
        <SystemLogger 
          events={events}
          onClear={clearLogs}
          onPauseToggle={handlePauseToggle}
          className="h-full"
        />
      </div>
    </div>
  );
};

export default ExecutionLogPage;
