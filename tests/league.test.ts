import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getStandings, getUpcomingMatches, getMatchResults, getTeamDetails } from '../server/league.ts';

test('standings are calculated from completed results', () => {
  const rows = getStandings();
  assert.deepEqual(rows.map(r => [r.id, r.points, r.goalDifference]), [['nor', 6, 4], ['uni', 3, 1], ['sur', 1, -2], ['cen', 1, -3]]);
  assert.ok(rows.every(r => r.played === 2));
});
test('fixtures exclude completed games and can filter by team', () => {
  assert.deepEqual(getUpcomingMatches().map(m => m.id), ['m5', 'm6']);
  assert.deepEqual(getUpcomingMatches('uni').map(m => m.id), ['m6']);
  assert.equal(getUpcomingMatches()[0].date, '2027-01-23T18:00:00-03:00');
});
test('results filter by round and never contain pending fixtures', () => {
  assert.equal(getMatchResults().length, 4);
  assert.deepEqual(getMatchResults(2).map(m => m.score), [[3, 0], [2, 0]]);
  assert.equal(getMatchResults(3).length, 0);
});
test('team details agree with standings, results and fixtures', () => {
  const details = getTeamDetails('uni');
  assert.equal(details.standing?.points, 3);
  assert.equal(details.recentResults.length, 2);
  assert.equal(details.upcomingMatches.length, 1);
});
