// The LRL search results have parallel chamber, legislature and party cells.
// Each line is one service interval. Never collapse multiple party codes into
// one or infer a party from a different chamber or legislature.
export function selectLrlSessionParty(chambers, sessions, parties, chamber, session) {
  const lines = (value) => value.split("\n").map((line) => line.trim());
  const chamberLines = lines(chambers);
  const sessionLines = lines(sessions);
  const partyLines = lines(parties);
  if (chamberLines.length !== sessionLines.length || sessionLines.length !== partyLines.length)
    return null;
  const target = chamber === "house" ? "H" : chamber === "senate" ? "S" : null;
  if (!target) return null;
  const matches = [];
  for (let i = 0; i < chamberLines.length; i++) {
    if (chamberLines[i] !== target) continue;
    const interval = /^(\d+)(?:st|nd|rd|th)(?:\s*-\s*(\d+)(?:st|nd|rd|th))?$/.exec(sessionLines[i]);
    if (!interval) return null;
    const start = Number(interval[1]);
    const end = Number(interval[2] ?? interval[1]);
    if (start <= session && session <= end) matches.push(partyLines[i]);
  }
  const distinct = [...new Set(matches)];
  return distinct.length === 1 && /^(R|D)$/.test(distinct[0]) ? distinct[0] : null;
}
