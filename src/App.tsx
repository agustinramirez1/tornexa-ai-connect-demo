import { useState } from 'react';
import { AiChatInline } from '@tensorpass/aiconnect-react';
import { demoDate, getStandings, getUpcomingMatches, getMatchResults, teamById, type TeamId } from '../server/league.ts';

const system = [
  'You are the assistant for a fictional football league, Tornexa Liga Demo 2027.',
  'Always query the available league tools before answering about standings, fixtures, teams or results.',
  'The simulation date is January 18, 2027, not the current date. All match times use America/Asuncion.',
  'Use only returned data, acknowledge unavailable information and explicitly state that league data is fictional when relevant.',
  'You can read data only. Never claim to change a result, register players or perform payments.',
  'Reply in the language the visitor uses.'
].join(' ');
const suggestions = [
  'Who is leading the league?',
  'What matches are scheduled this weekend?',
  'How many points does Unión FC have?',
  'Show the results from round 2.'
];
function Team({ id }: { id: TeamId }) {
  const team = teamById(id);
  return <span className="team"><span className="crest" style={{backgroundColor: team.color}} aria-hidden="true">{team.initials}</span><span>{team.name}</span></span>;
}
function dateLabel(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Asuncion' }).format(new Date(iso));
}
function timeLabel(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Asuncion' }).format(new Date(iso));
}
export function App() {
  const [tab, setTab] = useState<'fixtures' | 'results'>('fixtures');
  const [chatVisible, setChatVisible] = useState(true);
  const standings = getStandings();
  const upcoming = getUpcomingMatches();
  const results = getMatchResults(2);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar"><div className="topbar-inner">
      <a href="#main" className="brand" aria-label="Tornexa home"><span className="brand-mark">T</span><span>tornexa<span className="brand-dot">.</span></span></a>
      <div className="header-right"><span className="season-label">SEASON 2027</span><span className="demo-label"><span className="status-dot"/> Demo league</span></div>
    </div></header>
    <main id="main" className="dashboard">
      <section className="hero" aria-labelledby="heading">
        <div className="hero-content"><p className="eyebrow">FOOTBALL / PARAGUAY</p><h1 id="heading">Liga Demo 2027</h1><p className="hero-description">Your league, at a glance. Follow the standings and fixtures, or ask the AI assistant.</p><div className="hero-stats"><span><strong>4</strong> Teams</span><span><strong>3</strong> Rounds</span><span><strong>2</strong> Matches upcoming</span></div></div>
        <div className="pitch" aria-hidden="true"><div className="pitch-line"/><div className="pitch-circle"/><div className="pitch-box"/></div>
      </section>
      <div className="workspace">
        <div className="league-content">
          <section className="panel" aria-labelledby="matches-title">
            <div className="panel-header"><div><p className="eyebrow muted">MATCH CENTRE</p><h2 id="matches-title">Matchday</h2></div><span className="date-pill">Demo date · {demoDate}</span></div>
            <div className="tabs" role="group" aria-label="Match view"><button aria-pressed={tab === 'fixtures'} onClick={() => setTab('fixtures')}>Upcoming</button><button aria-pressed={tab === 'results'} onClick={() => setTab('results')}>Latest results</button></div>
            <div className="fixture-list">{(tab === 'fixtures' ? upcoming : results).map(m => <article className="fixture" key={m.id}>
              <div className="fixture-meta"><span>Round {m.round} · {dateLabel(m.date)}</span><span>{m.venue}</span></div>
              <div className="fixture-teams"><Team id={m.home}/><strong className="score">{m.score ? m.score.join(' – ') : timeLabel(m.date)}</strong><Team id={m.away}/></div>
              <div className="fixture-status">{m.score ? 'Full time' : 'Scheduled · Paraguay time'}</div>
            </article>)}</div>
          </section>
          <section className="panel" aria-labelledby="standings-title">
            <div className="panel-header"><div><p className="eyebrow muted">LEAGUE TABLE</p><h2 id="standings-title">Standings</h2></div><span className="date-pill">After round 2</span></div>
            <div className="table-wrap" tabIndex={0} role="region" aria-label="League standings, scroll horizontally if needed"><table><thead><tr><th scope="col">#</th><th scope="col">Team</th><th scope="col"><abbr title="Played">P</abbr></th><th scope="col"><abbr title="Goal difference">GD</abbr></th><th scope="col">Pts</th></tr></thead><tbody>{standings.map(r => <tr key={r.id}><td><span className={r.rank === 1 ? 'rank first' : 'rank'}>{r.rank}</span></td><th scope="row"><Team id={r.id}/></th><td>{r.played}</td><td>{r.goalDifference > 0 ? '+' : ''}{r.goalDifference}</td><td className="points">{r.points}</td></tr>)}</tbody></table></div>
          </section>
        </div>
        <aside className="panel assistant" aria-labelledby="assistant-title">
          <div className="panel-header"><div><p className="eyebrow muted">LEAGUE INTELLIGENCE</p><h2 id="assistant-title"><span className="ai-mark" aria-hidden="true">✦</span> Ask Tornexa</h2></div><button className="quiet-button" onClick={() => setChatVisible(v => !v)} aria-expanded={chatVisible} aria-controls="ai-chat">{chatVisible ? 'Hide' : 'Show'}</button></div>
          <p className="assistant-intro">Ask about teams, scores or upcoming matches with your own AI account.</p>
          <div id="ai-chat" hidden={!chatVisible}>
            <AiChatInline title="League assistant" intro="Ask about the demo league." system={system} mcp="/api/mcp" suggestions={suggestions}/>
          </div>
          <div className="assistant-note"><span className="status-dot"/> Powered by AI Connect · read-only league data</div>
          <p className="privacy-note">AI account credentials stay with AI Wallet. Questions and tool results may be processed by your selected provider. This demo uses fictional data only.</p>
        </aside>
      </div>
      <footer><span>Tornexa · Independent technical demo</span><span>Fictional league data · No customer information</span><a href="https://tensorpass.app/docs" target="_blank" rel="noreferrer">AI Connect documentation ↗</a></footer>
    </main>
  </>;
}
