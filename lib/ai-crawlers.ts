/**
 * Answer-engine crawlers named in robots.txt. User-agent * already allows
 * them; the named rules keep them allowed if that catch-all ever tightens.
 */
export const AI_ANSWER_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Bingbot',
] as const;

export type AiAnswerCrawler = (typeof AI_ANSWER_CRAWLERS)[number];
