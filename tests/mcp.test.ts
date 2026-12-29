import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { McpToolSource } from '@tensorpass/aiconnect';
import { createApp } from '../server/app.ts';

test('real AI Connect MCP client discovers and calls all four tools over HTTP', async (t) => {
  const http = createApp().listen(0, '127.0.0.1');
  await once(http, 'listening');
  t.after(() => { http.closeAllConnections(); http.close(); });
  const endpoint = `http://127.0.0.1:${(http.address() as AddressInfo).port}/api/mcp`;
  const client = new McpToolSource(endpoint, 'Tornexa integration test', { announce: false });
  const tools = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), ['get_match_results','get_standings','get_team_details','get_upcoming_matches']);
  const call = async (name: string, args: Record<string, unknown>) => {
    const response = await client.callTool(name, args);
    assert.equal(typeof response, 'string');
    const value = JSON.parse(response as string);
    assert.equal(value.fictionalData, true);
    return value.data;
  };
  assert.equal((await call('get_standings', {}))[0].name, 'AC Norte');
  assert.equal((await call('get_team_details', { team: 'uni' })).standing.points, 3);
  assert.equal((await call('get_upcoming_matches', { team: 'nor' }))[0].awayName, 'Deportivo Sur');
  assert.equal((await call('get_match_results', { round: 2 })).length, 2);
  const forbidden = await fetch(endpoint, { method: 'POST', headers: { origin: 'https://untrusted.example', 'content-type': 'application/json' }, body: '{}' });
  assert.equal(forbidden.status, 403);
});
