export enum LogLevel {
  ERROR = 'ERROR',
  WARN = 'WARN',
  INFO = 'INFO',
  DEBUG = 'DEBUG'
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  source: string;
  data?: any;
  error?: Error;
}

class Logger {
  private static formatTimestamp(): string {
    return new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  }

  private static createLogEntry(level: LogLevel, message: string, source: string, data?: any, error?: Error): LogEntry {
    return {
      timestamp: this.formatTimestamp(),
      level,
      message,
      source,
      data,
      error
    };
  }

  private static formatMessage(entry: LogEntry): string {
    let output = `${entry.timestamp} [${entry.source}] ${entry.level}: ${entry.message}`;
    
    if (entry.data) {
      output += ` :: ${typeof entry.data === 'string' ? entry.data : JSON.stringify(entry.data)}`;
    }
    
    return output;
  }

  static error(message: string, source: string = 'server', data?: any, error?: Error): void {
    const entry = this.createLogEntry(LogLevel.ERROR, message, source, data, error);
    console.error(this.formatMessage(entry));
    
    if (error) {
      console.error('Stack trace:', error.stack);
    }
  }

  static warn(message: string, source: string = 'server', data?: any): void {
    const entry = this.createLogEntry(LogLevel.WARN, message, source, data);
    console.warn(this.formatMessage(entry));
  }

  static info(message: string, source: string = 'server', data?: any): void {
    const entry = this.createLogEntry(LogLevel.INFO, message, source, data);
    console.log(this.formatMessage(entry));
  }

  static debug(message: string, source: string = 'server', data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      const entry = this.createLogEntry(LogLevel.DEBUG, message, source, data);
      console.log(this.formatMessage(entry));
    }
  }
}

export { Logger };