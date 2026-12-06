/** Readers often append “wiki” to a topic when looking for its encyclopedia entry. */
export function wikiSearchSubject(query: string): string {
  const text = query.trim();
  const scoped = /^(.+?)\s+on\s+robot\s+wiki([?？.!]?)$/iu.exec(text);
  if (scoped) return scoped[1] + scoped[2];
  // “Robot simulator wiki” names a topic. “Robot Wiki” and “ROS Wiki”
  // can name a site in their own right.
  return /^((?:robot|robotic|robotics)\s+[\p{L}\p{N}][\p{L}\p{N} .+-]*?)\s+wiki[?？.!]?$/iu.exec(text)?.[1] ?? text;
}
