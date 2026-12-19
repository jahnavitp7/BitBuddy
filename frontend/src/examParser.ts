export type Row = {
  title: string;
  earned: number;
  total: number;
  lecture: number;
  sub: boolean;
};
function mapping(t: string) {
  return /knapsack|backtrack/i.test(t)
    ? 13
    : /stack table|c to lc|lc.?3 code/i.test(t)
      ? 8
      : /secret array|box company|c output ii\b|string|multidimensional/i.test(
            t,
          )
        ? 10
        : /c output i\b|pointer/i.test(t)
          ? 9
          : 0;
}
export function parseExam(text: string) {
  const lines = text
    .split(/[\r\n\f]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const score = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*pts?$/i;
  const ti = lines.findIndex((s) => /^Total Points$/i.test(s));
  const tm =
    ti >= 0
      ? lines
          .slice(ti + 1, ti + 5)
          .map((s) => s.match(score))
          .find(Boolean)
      : null;
  const total = tm ? { earned: +tm[1], total: +tm[2] } : null;
  const rows: Row[] = [];
  const starts = lines
    .map((s, i) => (/^Question\s+\d+$/i.test(s) ? i : -1))
    .filter((i) => i >= 0);
  for (let k = 0; k < starts.length; k++) {
    const start = starts[k],
      q = lines[start].match(/\d+/)![0];
    let end = starts[k + 1] ?? lines.length;
    const stop = lines
      .slice(start + 1, end)
      .findIndex((s) => /^ECE\s*220$/i.test(s));
    if (stop >= 0) end = start + 1 + stop;
    const block = lines.slice(start + 1, end);
    const title =
      block.find(
        (s) =>
          !score.test(s) &&
          !/^\d+\.\d+$/.test(s) &&
          !/[+✓\uE000-\uF8FF]/.test(s),
      ) || "Question " + q;
    const hits = block
      .map((s, i) => ({ m: s.match(score), i }))
      .filter((x) => x.m && +x.m[1] <= +x.m[2] && +x.m[2] > 0);
    if (!hits.length) continue;
    const p = hits[0].m!;
    rows.push({
      title: `Q${q} · ${title}`,
      earned: +p[1],
      total: +p[2],
      lecture: mapping(title),
      sub: false,
    });
    const subs = block
      .map((s, i) => (s.startsWith(q + ".") && /^\d+\.\d+$/.test(s) ? i : -1))
      .filter((i) => i >= 0);
    for (let j = 0; j < subs.length; j++) {
      const a = subs[j],
        b = subs[j + 1] ?? block.length;
      const matches = hits.filter(
        (h) => h.i > a && h.i < b && h.i !== hits[0].i,
      );
      if (matches.length !== 1) continue;
      const h = matches[0],
        name =
          block
            .slice(a + 1, b)
            .find(
              (s) =>
                !score.test(s) &&
                !/^\d+\.\d+$/.test(s) &&
                !/[+✓\uE000-\uF8FF]/.test(s),
            ) || "Subquestion";
      rows.push({
        title: `${block[a]} · ${name}`,
        earned: +h.m![1],
        total: +h.m![2],
        lecture: mapping(name) || mapping(title),
        sub: true,
      });
    }
  }
  return {
    rows,
    total,
    exam: text.match(/\b(Midterm\s*\d+|Final Exam)\b/i)?.[1] || "Other",
  };
}
