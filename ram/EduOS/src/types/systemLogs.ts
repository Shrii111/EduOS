export type LogLevel = 'info' | 'warning' | 'error' | 'debug';

export type EventType = 
  | 'process_start'
  | 'process_terminate'
  | 'process_block'
  | 'process_unblock'
  | 'context_switch'
  | 'memory_alloc'
  | 'memory_free'
  | 'io_read'
  | 'io_write'
  | 'syscall'
  | 'interrupt'
  | 'exception';

export interface SystemEvent {
  id: string;
  timestamp: string;
  type: EventType;
  level: LogLevel;
  processId?: number | string;
  processName?: string;
  details: Record<string, any>;
  message: string;
}

export interface SystemLogsState {
  events: SystemEvent[];
  filters: {
    eventTypes: EventType[];
    logLevels: LogLevel[];
    searchQuery: string;
  };
  isPaused: boolean;
  autoScroll: boolean;
}
