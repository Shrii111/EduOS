import React, { useState } from 'react';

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

interface SystemLoggerProps {
  events: SystemEvent[];
  className?: string;
  onClear?: () => void;
  onPauseToggle?: (isPaused: boolean) => void;
}

const eventTypeIcons = {
  process: '⚙️',
  memory: '💾',
  file: '📁',
  system: '🖥️',
};

const logLevelColors = {
  info: 'text-black',
  warning: 'text-black',
  error: 'text-black',
  debug: 'text-black',
};

const bgColors = {
  info: 'bg-white',
  warning: 'bg-white',
  error: 'bg-white',
  debug: 'bg-white',
};

const borderColors = {
  info: 'border-gray-200',
  warning: 'border-gray-200',
  error: 'border-gray-200',
  debug: 'border-gray-200',
};

const LogLevelBadge: React.FC<{ level: LogLevel }> = ({ level }) => {
  const bgColors = {
    info: 'bg-blue-100',
    warning: 'bg-yellow-100',
    error: 'bg-red-100',
    debug: 'bg-gray-100'
  };

  return (
    <span className={`px-1.5 py-0.5 text-[10px] rounded font-medium text-black ${bgColors[level]}`}>
      {level}
    </span>
  );
};

const EventTypeBadge: React.FC<{ type: EventType }> = ({ type }) => (
  <span className="px-1.5 py-0.5 text-[10px] rounded bg-indigo-100 text-black">
    {eventTypeIcons[type]} {type}
  </span>
);

export const SystemLogger: React.FC<SystemLoggerProps> = ({
  events,
  className = '',
  onClear,
  onPauseToggle,
}) => {
  // Force all text to be black
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .system-logger * {
        color: black !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
      return undefined;
    };
  }, []);
  const [isPaused, setIsPaused] = useState(false);
  const [filters, setFilters] = useState<{
    levels: LogLevel[];
    types: EventType[];
    search: string;
  }>({
    levels: [],
    types: [],
    search: '',
  });

  const filteredEvents = events.filter(event => {
    const matchesLevel = filters.levels.length === 0 || filters.levels.includes(event.level);
    const matchesType = filters.types.length === 0 || filters.types.includes(event.type);
    const matchesSearch = event.message.toLowerCase().includes(filters.search.toLowerCase());
    return matchesLevel && matchesType && matchesSearch;
  });

  const togglePause = () => {
    const newPausedState = !isPaused;
    setIsPaused(newPausedState);
    onPauseToggle?.(newPausedState);
  };

  return (
    <div className={`system-logger flex flex-col h-full bg-white border border-gray-200 rounded-lg overflow-hidden text-black ${className}`} style={{ color: 'black' }}>
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-black">System Logs</h2>
            <p className="text-sm text-black">Real-time system event logging</p>
          </div>
          <button
            onClick={togglePause}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border text-white focus:outline-none focus:ring-2 focus:ring-offset-1 ${
              isPaused 
                ? 'bg-green-600 border-green-700 hover:bg-green-700 focus:ring-green-500' 
                : 'bg-green-600 border-green-700 hover:bg-green-700 focus:ring-green-500'
            }`}
          >
            {isPaused ? '▶ Resume' : '⏸ Pause'}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mt-3 px-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white text-black placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm"
            placeholder="Search logs..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>
      </div>

      {/* Logs Container */}
      <div className="flex-1 overflow-y-auto p-2 bg-gray-50 text-black">
        {filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <div className="p-3 mb-3 rounded-full bg-gray-100">
              <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-black">No logs found</h3>
            <p className="mt-1 text-xs text-black font-medium">
              {filters.levels.length > 0 || filters.types.length > 0 || filters.search 
                ? 'Try adjusting your filters or search term'
                : 'Logs will appear here as they are generated'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className={`p-3 rounded-md border ${borderColors[event.level]} ${bgColors[event.level]} shadow-xs hover:shadow-sm transition-colors text-black`}
              >
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5">
                    <span className="text-lg text-black">
                      {eventTypeIcons[event.type]}
                    </span>
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-sm font-medium">
                        {event.message}
                      </span>
                      <span className="text-xs whitespace-nowrap">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </span>
                      <LogLevelBadge level={event.level} />
                      <EventTypeBadge type={event.type} />
                      {event.details && (
                        <span className="text-xs font-mono">
                          {Object.entries(event.details)
                            .filter(([key]) => key !== 'source' && key !== 'timestamp')
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(' | ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-1.5 border-t border-gray-200 bg-gray-100 text-xs text-black flex justify-between items-center">
        <div>
          Showing <span className="font-medium text-black">{filteredEvents.length}</span> of <span className="font-medium text-black">{events.length}</span> events
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-black ${
            isPaused ? 'bg-yellow-100' : 'bg-green-100'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isPaused ? 'bg-yellow-500' : 'bg-green-500'}`}></span>
            {isPaused ? 'Paused' : 'Live'}
          </span>
        </div>
      </div>
    </div>
  );
};
