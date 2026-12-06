/** Readers often append “wiki” to a topic when looking for its encyclopedia entry. */
export function wikiSearchSubject(query: string): string {
  const text = query.trim();
  const topic = /^(.+?)\s+on\s+robot\s+wiki$/iu.exec(text)?.[1];
  if (topic) return topic;
  // “Robot simulator wiki” names a topic. “Robot Wiki” and “ROS Wiki”
  // can name a site in their own right.
  return /^((?:robot|robotic|robotics)\s+[\p{L}\p{N}][\p{L}\p{N} .+-]*?)\s+wiki$/iu.exec(text)?.[1] ?? text;
}
