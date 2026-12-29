// An entirely fictional league. No customer or production data is used.
export const league = { name: 'Liga Demo', season: 2027, timeZone: 'America/Asuncion' } as const;
export const teams = [
  { id: 'nor', name: 'AC Norte', initials: 'AN', color: '#236e66' },
  { id: 'uni', name: 'Unión FC', initials: 'UF', color: '#4267a6' },
  { id: 'sur', name: 'Deportivo Sur', initials: 'DS', color: '#a65a38' },
  { id: 'cen', name: 'Atlético Central', initials: 'AC', color: '#6f5194' },
] as const;
export type TeamId = typeof teams[number]['id'];
type Match = { id: string; round: number; date: string; home: TeamId; away: TeamId; venue: string; score: [number, number] | null };
export const matches: Match[] = [
  { id: 'm1', round: 1, date: '2027-01-09T18:00:00-03:00', home: 'nor', away: 'uni', venue: 'Cancha Norte', score: [2, 1] },
  { id: 'm2', round: 1, date: '2027-01-09T20:00:00-03:00', home: 'sur', away: 'cen', venue: 'Cancha Norte', score: [1, 1] },
  { id: 'm3', round: 2, date: '2027-01-16T18:00:00-03:00', home: 'nor', away: 'cen', venue: 'Cancha Norte', score: [3, 0] },
  { id: 'm4', round: 2, date: '2027-01-16T20:00:00-03:00', home: 'uni', away: 'sur', venue: 'Cancha Norte', score: [2, 0] },
  { id: 'm5', round: 3, date: '2027-01-23T18:00:00-03:00', home: 'nor', away: 'sur', venue: 'Cancha Norte', score: null },
  { id: 'm6', round: 3, date: '2027-01-23T20:00:00-03:00', home: 'uni', away: 'cen', venue: 'Cancha Norte', score: null },
];
export const demoDate = '2027-01-18';
export function teamById(id: TeamId) {
  return teams.find(t => t.id === id)!;
}
export function getStandings() {
  const rows = teams.map(team => ({ ...team, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }));
  for (const match of matches) {
    if (!match.score) continue;
    const [h, a] = match.score;
    for (const [id, scored, conceded] of [[match.home, h, a], [match.away, a, h]] as const) {
      const row = rows.find(r => r.id === id)!;
      row.played++; row.goalsFor += scored; row.goalsAgainst += conceded;
      if (scored > conceded) { row.wins++; row.points += 3; }
      else if (scored === conceded) { row.draws++; row.points++; }
      else row.losses++;
    }
  }
  return rows.map(r => ({ ...r, goalDifference: r.goalsFor - r.goalsAgainst }))
    .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.name.localeCompare(b.name))
    .map((r, index) => ({ rank: index + 1, ...r }));
}
function describe(match: Match) {
  return { ...match, homeName: teamById(match.home).name, awayName: teamById(match.away).name };
}
export function getUpcomingMatches(team?: TeamId) {
  return matches.filter(m => m.score === null && (!team || m.home === team || m.away === team))
    .sort((a,b) => a.date.localeCompare(b.date)).map(describe);
}
export function getMatchResults(round?: number) {
  return matches.filter(m => m.score !== null && (round === undefined || m.round === round)).map(describe);
}
export function getTeamDetails(id: TeamId) {
  return { team: teamById(id), standing: getStandings().find(r => r.id === id),
    recentResults: getMatchResults().filter(m => m.home === id || m.away === id), upcomingMatches: getUpcomingMatches(id) };
}
