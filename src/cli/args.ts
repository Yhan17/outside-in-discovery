export type AgentName = "cursor" | "codex" | "claude";

export interface CliArguments {
  command: string;
  positionals: string[];
  options: Record<string, string | boolean>;
}

export function parseArguments(argv: string[]): CliArguments {
  const positionals: string[] = [];
  const options: Record<string, string | boolean> = {};
  let command = "help";
  let commandFound = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token) continue;
    if (!token.startsWith("-")) {
      if (!commandFound) {
        command = token;
        commandFound = true;
      } else {
        positionals.push(token);
      }
      continue;
    }

    const normalized = token.replace(/^--?/u, "");
    const equals = normalized.indexOf("=");
    if (equals >= 0) {
      options[normalized.slice(0, equals)] = normalized.slice(equals + 1);
      continue;
    }

    const next = argv[index + 1];
    if (next && !next.startsWith("-")) {
      options[normalized] = next;
      index += 1;
    } else {
      options[normalized] = true;
    }
  }

  return { command, positionals, options };
}

export function optionString(args: CliArguments, name: string, fallback?: string): string | undefined {
  const value = args.options[name];
  return typeof value === "string" ? value : fallback;
}

export function optionBoolean(args: CliArguments, name: string): boolean {
  return args.options[name] === true || args.options[name] === "true";
}

export function optionAgent(args: CliArguments, fallback: AgentName = "cursor"): AgentName {
  const value = optionString(args, "agent", fallback);
  if (value === "cursor" || value === "codex" || value === "claude") return value;
  throw new Error(`Unknown agent '${value}'. Expected cursor, codex or claude.`);
}
