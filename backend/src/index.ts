import app from "./app";
import { closeDatabasePool, testDatabaseConnection } from "./config/db";
import { env } from "./config/env";

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[38;5;48m",
  mint: "\x1b[38;5;85m",
  cyan: "\x1b[38;5;51m",
  purple: "\x1b[38;5;141m",
  pink: "\x1b[38;5;211m",
  amber: "\x1b[38;5;214m",
  red: "\x1b[38;5;203m",
  white: "\x1b[97m",
  gray: "\x1b[90m",
} as const;

const BOX_WIDTH = 60;

function stripAnsi(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

function fitLine(content: string, width = BOX_WIDTH - 4): string {
  const visible = stripAnsi(content);
  if (visible.length > width) {
    return `${visible.slice(0, width - 3)}...`;
  }
  return content + " ".repeat(width - visible.length);
}

function row(content: string): string {
  const border = ANSI.gray + "│" + ANSI.reset;
  return `${border}  ${fitLine(content)}  ${border}`;
}

function divider(): string {
  return `${ANSI.gray}├${"─".repeat(BOX_WIDTH)}┤${ANSI.reset}`;
}

function buildEqualizer(): string {
  const bars = [
    `${ANSI.green}▁▂▄▆█▇▅▃`,
    `${ANSI.mint}▂▄▆█▆▄▂▃`,
    `${ANSI.cyan}▅▇█▆▄▂▁▂`,
    `${ANSI.purple}▄▆█▇▅▃▂▄`,
    `${ANSI.pink}▆█▆▄▂▃▅▇`,
    `${ANSI.cyan}█▆▄▂▁▂▄▆`,
    `${ANSI.green}▇▅▃▂▄▆█▅`,
  ];
  return bars.join("") + ANSI.reset;
}

function printMusicBanner(dbStatus: {
  connected: boolean;
  error?: string;
}): void {
  const top = `${ANSI.gray}╭${"─".repeat(BOX_WIDTH)}╮${ANSI.reset}`;
  const bottom = `${ANSI.gray}╰${"─".repeat(BOX_WIDTH)}╯${ANSI.reset}`;

  const serverUrl = `http://localhost:${env.PORT}`;
  const dbLabel = dbStatus.connected
    ? `${ANSI.green}● Connected${ANSI.reset} ${ANSI.dim}(${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME})${ANSI.reset}`
    : `${ANSI.amber}○ Offline${ANSI.reset} ${ANSI.dim}(check .env MySQL config)${ANSI.reset}`;

  const lines = [
    "",
    top,
    row(
      `${ANSI.green}${ANSI.bold}♪  PERSONAL MUSIC${ANSI.reset} ${ANSI.dim}·${ANSI.reset} ${ANSI.white}Backend Studio API${ANSI.reset}`
    ),
    row(buildEqualizer()),
    divider(),
    row(
      `${ANSI.green}▶${ANSI.reset}  ${ANSI.bold}${ANSI.white}NOW SPINNING${ANSI.reset}   ${ANSI.green}━━━━━━━━━━━━━●${ANSI.gray}━━━━━━━━━━${ANSI.reset}   ${ANSI.cyan}LIVE${ANSI.reset}`
    ),
    row(""),
    row(
      `${ANSI.gray}Server   ${ANSI.reset}${ANSI.cyan}${serverUrl}${ANSI.reset}`
    ),
    row(
      `${ANSI.gray}Health   ${ANSI.reset}${ANSI.white}${serverUrl}/api/health${ANSI.reset}`
    ),
    row(
      `${ANSI.gray}Stream   ${ANSI.reset}${ANSI.purple}${serverUrl}/api/stream/:songId${ANSI.reset}`
    ),
    row(`${ANSI.gray}MySQL    ${ANSI.reset}${dbLabel}`),
    row(
      `${ANSI.gray}Mode     ${ANSI.reset}${ANSI.mint}${env.NODE_ENV.toUpperCase()}${ANSI.reset}`
    ),
    divider(),
    row(
      `${ANSI.gray}« PREV    ${ANSI.green}[ ▶ PLAYING ]${ANSI.gray}    NEXT »     Ctrl+C to stop${ANSI.reset}`
    ),
    bottom,
  ];

  if (!dbStatus.connected && dbStatus.error) {
    lines.push(
      `  ${ANSI.amber}⚠ MySQL:${ANSI.reset} ${ANSI.dim}${dbStatus.error}${ANSI.reset}`
    );
  }

  lines.push("");
  console.log(lines.join("\n"));
}

async function bootstrap(): Promise<void> {
  let dbStatus: { connected: boolean; error?: string } = { connected: false };

  try {
    await testDatabaseConnection();
    dbStatus = { connected: true };
  } catch (err) {
    dbStatus = {
      connected: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const server = app.listen(env.PORT, () => {
    printMusicBanner(dbStatus);
  });

  const shutdown = async (signal: string) => {
    console.log(
      `\n  ${ANSI.pink}■${ANSI.reset} ${ANSI.white}Stopping Personal Music server${ANSI.reset} ${ANSI.dim}(${signal})${ANSI.reset}...`
    );
    server.close(async () => {
      await closeDatabasePool();
      console.log(
        `  ${ANSI.green}♪${ANSI.reset} ${ANSI.dim}Playback stopped cleanly. Goodbye!${ANSI.reset}\n`
      );
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void bootstrap();
