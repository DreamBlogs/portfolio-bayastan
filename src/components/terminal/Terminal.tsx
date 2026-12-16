import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import type { PortfolioData } from '../../types/portfolio.ts';
import {
  autocompleteCommand,
  createWelcomeLines,
  executeCommand,
  TERMINAL_COMMANDS,
  type TerminalOutputLine,
} from './commands.ts';

export interface TerminalProps {
  readonly data: PortfolioData;
}

interface LogEntry {
  readonly id: number;
  readonly command?: string;
  readonly isError?: boolean;
  readonly lines: readonly TerminalOutputLine[];
}

export function Terminal({ data }: TerminalProps) {
  const [logEntries, setLogEntries] = useState<readonly LogEntry[]>(() => [
    {
      id: 0,
      lines: createWelcomeLines(data),
    },
  ]);
  const [inputValue, setInputValue] = useState<string>('');
  const [commandHistory, setCommandHistory] = useState<readonly string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [caretIndex, setCaretIndex] = useState<number>(0);

  const draftBeforeHistoryRef = useRef<string>('');
  const nextEntryIdRef = useRef<number>(1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  const promptPrefix = `${data.profile.terminalHandle}@portfolio:~$`;

  const scrollLogToBottom = useCallback(() => {
    window.requestAnimationFrame(() => {
      const container = logContainerRef.current;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    });
  }, []);

  const runCommand = useCallback(
    (rawCommand: string) => {
      const trimmed = rawCommand.trim();
      if (trimmed) {
        setCommandHistory((prev) => [...prev, trimmed]);
      }
      setHistoryCursor(-1);
      draftBeforeHistoryRef.current = '';

      const result = executeCommand(rawCommand, data);
      if (result.type === 'noop') {
        return;
      }

      if (result.type === 'clear') {
        setLogEntries([]);
        return;
      }

      const id = nextEntryIdRef.current;
      nextEntryIdRef.current += 1;

      setLogEntries((prev) => [
        ...prev,
        {
          id,
          command: result.command,
          isError: result.isError,
          lines: result.lines,
        },
      ]);
      scrollLogToBottom();
    },
    [data, scrollLogToBottom]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const current = inputValue;
    setInputValue('');
    setCaretIndex(0);
    runCommand(current);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      inputRef.current?.blur();
      return;
    }

    if (event.key === 'Tab') {
      const completed = autocompleteCommand(inputValue);
      if (completed) {
        event.preventDefault();
        setInputValue(completed);
        setCaretIndex(completed.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      if (commandHistory.length === 0) {
        return;
      }
      event.preventDefault();
      if (historyCursor === -1) {
        draftBeforeHistoryRef.current = inputValue;
        const nextIdx = commandHistory.length - 1;
        const nextVal = commandHistory[nextIdx] ?? '';
        setHistoryCursor(nextIdx);
        setInputValue(nextVal);
        setCaretIndex(nextVal.length);
      } else if (historyCursor > 0) {
        const nextIdx = historyCursor - 1;
        const nextVal = commandHistory[nextIdx] ?? '';
        setHistoryCursor(nextIdx);
        setInputValue(nextVal);
        setCaretIndex(nextVal.length);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      if (historyCursor === -1) {
        return;
      }
      event.preventDefault();
      if (historyCursor < commandHistory.length - 1) {
        const nextIdx = historyCursor + 1;
        const nextVal = commandHistory[nextIdx] ?? '';
        setHistoryCursor(nextIdx);
        setInputValue(nextVal);
        setCaretIndex(nextVal.length);
      } else {
        const restored = draftBeforeHistoryRef.current;
        setHistoryCursor(-1);
        setInputValue(restored);
        setCaretIndex(restored.length);
      }
    }
  };

  // Global '/' shortcut focuses terminal input without auto-focusing on page load
  useEffect(() => {
    const handleGlobalShortcut = (event: globalThis.KeyboardEvent) => {
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        active instanceof HTMLSelectElement ||
        (active instanceof HTMLElement && active.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener('keydown', handleGlobalShortcut);
    return () => {
      window.removeEventListener('keydown', handleGlobalShortcut);
    };
  }, []);

  const handleShellClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button, input')) {
      return;
    }
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      return;
    }
    inputRef.current?.focus();
  };

  return (
    <section
      id="terminal"
      aria-labelledby="terminal-heading"
      className="portfolio-section content-column"
    >
      <header className="portfolio-section__header">
        <span className="section-index">&gt;_ // INTERACTIVE TERMINAL</span>
        <h2 id="terminal-heading" className="section-title">
          Terminal
        </h2>
        <p className="muted-line">
          Query portfolio data via CLI commands or tap a shortcut below.
        </p>
      </header>

      <div
        className="terminal-shortcuts"
        role="group"
        aria-label="Quick terminal commands"
      >
        {TERMINAL_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            className="terminal-shortcut-btn"
            onClick={() => runCommand(cmd)}
          >
            [{cmd}]
          </button>
        ))}
      </div>

      <div className="terminal-shell" onClick={handleShellClick}>
        <div
          ref={logContainerRef}
          className="terminal-log"
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label="Terminal output log"
        >
          {logEntries.map((entry) => (
            <div key={entry.id} className="terminal-entry">
              {entry.command !== undefined ? (
                <div className="terminal-entry__command">
                  <span className="terminal-prompt" aria-hidden="true">
                    {promptPrefix}{' '}
                  </span>
                  <span className="terminal-typed">{entry.command}</span>
                </div>
              ) : null}

              {entry.lines.map((line, idx) => (
                <div
                  key={idx}
                  className={`terminal-line terminal-line--${
                    line.tone ?? 'default'
                  }`}
                >
                  <span>{line.text}</span>
                  {line.link ? (
                    <a
                      href={line.link.href}
                      target={line.link.external ? '_blank' : undefined}
                      rel={
                        line.link.external ? 'noopener noreferrer' : undefined
                      }
                      className="endpoint-link"
                    >
                      {line.link.label}
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>

        <form className="terminal-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="terminal-command-input" className="sr-only">
            Terminal command input
          </label>
          <span className="terminal-prompt" aria-hidden="true">
            {promptPrefix}
          </span>
          <div className="terminal-input-wrap">
            <input
              id="terminal-command-input"
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setCaretIndex(
                  e.target.selectionStart ?? e.target.value.length
                );
                if (historyCursor !== -1) {
                  setHistoryCursor(-1);
                }
              }}
              onSelect={(e) => {
                const target = e.currentTarget;
                setCaretIndex(target.selectionStart ?? target.value.length);
              }}
              onKeyDown={handleKeyDown}
              onFocus={(e) => {
                setIsFocused(true);
                setCaretIndex(
                  e.currentTarget.selectionStart ?? e.currentTarget.value.length
                );
              }}
              onBlur={() => setIsFocused(false)}
              placeholder="type 'help' and press Enter..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            <span
              className={`terminal-block-cursor${
                isFocused ? ' terminal-block-cursor--active' : ''
              }`}
              style={{ left: `${caretIndex}ch` }}
              aria-hidden="true"
            />
          </div>
        </form>
      </div>
    </section>
  );
}
