/** Readers often append “wiki” to a topic when looking for its encyclopedia entry. */
export function wikiSearchSubject(query: string): string {
  const text = query.trim();
  const scoped = /^(.+?)\s+on\s+robot\s+wiki([?？.!]?)$/iu.exec(text);
  if (scoped) return scoped[1] + scoped[2];
  // These subjects have a dedicated article or company entry. Keep
  // extra qualifiers intact and leave other names to full-text search.
  const subject = /^(physical intelligence|intuitive surgical|unitree|jepa)\s+wiki[?？.!]?$/iu.exec(text);
  if (subject) return subject[1];
  // “Robot simulator wiki” names a topic. “Robot Wiki” and “ROS Wiki”
  // can name a site in their own right.
  return /^((?:robot|robotic|robotics)\s+[\p{L}\p{N}][\p{L}\p{N} .+-]*?)\s+wiki[?？.!]?$/iu.exec(text)?.[1] ?? text;
}
