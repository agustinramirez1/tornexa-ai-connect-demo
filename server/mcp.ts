import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { league, demoDate, getStandings, getUpcomingMatches, getMatchResults, getTeamDetails } from './league.ts';

const teamId = z.enum(['nor', 'uni', 'sur', 'cen']);
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
function result(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify({ league, demoDate, fictionalData: true, data }) }] };
}
export function createLeagueServer() {
  const server = new McpServer({ name: 'tornexa-league-demo', version: '1.0.0' });
  server.registerTool('get_standings', {
    description: 'Read the current league standings; points are calculated from completed matches, three for a win and one for a draw.',
    inputSchema: {}, annotations,
  }, async () => result(getStandings()));
  server.registerTool('get_upcoming_matches', {
    description: 'List scheduled matches, optionally filtered by team. Dates are ISO timestamps in Paraguay time. The fictional demo date is January 18, 2027.',
    inputSchema: { team: teamId.optional() }, annotations,
  }, async ({ team }) => result(getUpcomingMatches(team)));
  server.registerTool('get_match_results', {
    description: 'Read completed match scores, optionally by round.',
    inputSchema: { round: z.number().int().min(1).max(3).optional() }, annotations,
  }, async ({ round }) => result(getMatchResults(round)));
  server.registerTool('get_team_details', {
    description: 'Read a team and its standings, recent scores, and upcoming fixtures. nor=AC Norte, uni=Unión FC, sur=Deportivo Sur, cen=Atlético Central.',
    inputSchema: { team: teamId }, annotations,
  }, async ({ team }) => result(getTeamDetails(team)));
  return server;
}
