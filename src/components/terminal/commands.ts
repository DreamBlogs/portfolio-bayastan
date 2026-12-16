import type { PortfolioData } from '../../types/portfolio.ts';

export const TERMINAL_COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'contact',
  'clear',
] as const;

export type TerminalCommandName = (typeof TERMINAL_COMMANDS)[number];

export interface TerminalLinkToken {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface TerminalOutputLine {
  readonly text: string;
  readonly tone?: 'default' | 'primary' | 'accent' | 'muted';
  readonly link?: TerminalLinkToken;
}

export type CommandExecutionResult =
  | { readonly type: 'noop' }
  | { readonly type: 'clear' }
  | {
      readonly type: 'output';
      readonly command: string;
      readonly isError: boolean;
      readonly lines: readonly TerminalOutputLine[];
    };

export function autocompleteCommand(rawInput: string): TerminalCommandName | null {
  const normalized = rawInput.trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  const matches = TERMINAL_COMMANDS.filter(
    (cmd) => cmd.startsWith(normalized) && cmd !== normalized
  );
  return matches.length === 1 ? (matches[0] ?? null) : null;
}

export function createWelcomeLines(data: PortfolioData): readonly TerminalOutputLine[] {
  return [
    {
      text: `${data.profile.ownerName} // interactive terminal ready`,
      tone: 'primary',
    },
    {
      text: "type 'help' to list commands · press '/' to focus · 'esc' to release focus",
      tone: 'muted',
    },
  ];
}

/**
 * Pure deterministic command processor with zero React or DOM dependencies.
 */
export function executeCommand(
  rawInput: string,
  data: PortfolioData
): CommandExecutionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { type: 'noop' };
  }

  const normalized = trimmed.toLowerCase();
  const tokens = normalized.split(/\s+/);
  const cmd = tokens[0] ?? '';

  switch (cmd) {
    case 'help': {
      return {
        type: 'output',
        command: trimmed,
        isError: false,
        lines: [
          { text: 'AVAILABLE COMMANDS //', tone: 'primary' },
          { text: '  help      list available terminal commands' },
          { text: '  about     print biography and profile facts' },
          { text: '  skills    print categorized technical skills' },
          { text: '  projects  list projects with stack and links' },
          { text: '  contact   list direct contact endpoints' },
          { text: '  clear     clear terminal output log' },
          {
            text: 'KEYS // Up/Down: history · Tab: complete · Esc: blur input',
            tone: 'muted',
          },
        ],
      };
    }

    case 'about': {
      const lines: TerminalOutputLine[] = [
        {
          text: `02 // ABOUT :: ${data.profile.ownerName} (${data.profile.roleTagline})`,
          tone: 'primary',
        },
        ...data.profile.aboutParagraphs.map((paragraph) => ({
          text: `  ${paragraph}`,
        })),
        ...data.profile.facts.map((fact) => ({
          text: `  ${fact.label.padEnd(10, ' ')} :: ${fact.value}`,
          tone: 'muted' as const,
        })),
        {
          text: '  ',
          link: { label: '-> jump to #about section', href: '#about' },
        },
      ];
      return {
        type: 'output',
        command: trimmed,
        isError: false,
        lines,
      };
    }

    case 'skills': {
      const lines: TerminalOutputLine[] = [
        { text: '03 // SKILLS', tone: 'primary' },
      ];
      for (const group of data.skills) {
        lines.push({
          text: `  [${group.category}]`,
          tone: 'accent',
        });
        lines.push({
          text: `    ${group.items.join(' · ')}`,
        });
      }
      lines.push({
        text: '  ',
        link: { label: '-> jump to #skills section', href: '#skills' },
      });
      return {
        type: 'output',
        command: trimmed,
        isError: false,
        lines,
      };
    }

    case 'projects': {
      const lines: TerminalOutputLine[] = [
        { text: '04 // PROJECTS', tone: 'primary' },
      ];
      data.projects.forEach((project, idx) => {
        const indexTag = String(idx + 1).padStart(2, '0');
        lines.push({
          text: `  [${indexTag}] ${project.title} (${project.year}) // ${project.slug}`,
          tone: 'primary',
        });
        lines.push({
          text: `       ${project.summary}`,
        });
        lines.push({
          text: `       stack: ${project.stack.join(' · ')}`,
          tone: 'muted',
        });
        if (project.repoUrl) {
          lines.push({
            text: '       source: ',
            tone: 'muted',
            link: {
              label: project.repoUrl,
              href: project.repoUrl,
              external: true,
            },
          });
        }
        if (project.liveUrl) {
          lines.push({
            text: '       live:   ',
            tone: 'muted',
            link: {
              label: project.liveUrl,
              href: project.liveUrl,
              external: true,
            },
          });
        }
      });
      lines.push({
        text: '  ',
        link: { label: '-> jump to #projects section', href: '#projects' },
      });
      return {
        type: 'output',
        command: trimmed,
        isError: false,
        lines,
      };
    }

    case 'contact': {
      const lines: TerminalOutputLine[] = [
        { text: '05 // CONTACT ENDPOINTS', tone: 'primary' },
        ...data.profile.contacts.map((endpoint) => ({
          text: `  > ${endpoint.label.padEnd(10, ' ')} -> `,
          tone: 'muted' as const,
          link: {
            label: endpoint.value,
            href: endpoint.href,
            ...(endpoint.external ? { external: true } : {}),
          },
        })),
        {
          text: '  ',
          link: { label: '-> jump to #contact section', href: '#contact' },
        },
      ];
      return {
        type: 'output',
        command: trimmed,
        isError: false,
        lines,
      };
    }

    case 'clear': {
      return { type: 'clear' };
    }

    default: {
      return {
        type: 'output',
        command: trimmed,
        isError: true,
        lines: [
          {
            text: `command not found: ${trimmed}. type 'help' for available commands.`,
            tone: 'accent',
          },
        ],
      };
    }
  }
}
