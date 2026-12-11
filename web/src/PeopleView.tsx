import { useEffect, useMemo, useState } from 'react';
import type { PeopleGraph } from '../../shared/types';
import { personKey, withoutInitials } from '../../shared/names';
import { api } from './api';
import { PersonStar, useStarredPeople } from './starredPeople';
import { href } from './util';

type Person = PeopleGraph['people'][number] & { key: string; count: number; starred: boolean };

/** Everyone named in your notes, starred people first, each linking to the notes they're in. */
export function PeopleView({ tick }: { tick: number }) {
  const { list: starredList } = useStarredPeople();
  const [graph, setGraph] = useState<PeopleGraph | null>(null);
  const [sort, setSort] = useState<'count' | 'alpha'>('count');
  const [q, setQ] = useState('');

  useEffect(() => {
    api.peopleGraph().then(setGraph).catch(() => setGraph({ notes: [], people: [] }));
  }, [tick]);

  const people = useMemo<Person[]>(() => {
    const starredKeys = new Map<string, string>();
    for (const s of starredList) {
      starredKeys.set(s.key, s.key);
      starredKeys.set(withoutInitials(s.key), s.key);
    }
    const list: Person[] = (graph?.people || []).map((p) => {
      const sk = starredKeys.get(p.id) || starredKeys.get(withoutInitials(p.id));
      // A starred person links by their starred key, so the sidebar shows them as selected.
      return { ...p, key: sk || p.id, count: p.appears.length + p.mentioned.length, starred: !!sk };
    });
    // Starred people who aren't in any note yet still belong on the page.
    for (const s of starredList) {
      if (!list.some((p) => p.key === s.key)) list.push({ id: s.key, name: s.name, appears: [], mentioned: [], key: s.key, count: 0, starred: true });
    }
    const needle = personKey(q);
    const shown = needle ? list.filter((p) => personKey(p.name).includes(needle)) : list;
    return sort === 'count' ? shown.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)) : shown.sort((a, b) => a.name.localeCompare(b.name));
  }, [graph, starredList, sort, q]);

  const max = Math.max(1, ...people.map((p) => p.count));
  const groups = [
    { label: 'Starred', list: people.filter((p) => p.starred) },
    { label: 'Everyone else', list: people.filter((p) => !p.starred) },
  ].filter((g) => g.list.length);
  const total = (graph?.people.length || 0) + starredList.filter((s) => !(graph?.people || []).some((p) => p.id === s.key || withoutInitials(p.id) === withoutInitials(s.key))).length;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>People</h1>
          <p className="muted">
            {graph ? `${total} people across ${graph.notes.length} notes, ${starredList.length} starred.` : 'Loading…'}
          </p>
        </div>
        <div className="page-actions">
          <input className="people-filter" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a person…" aria-label="Find a person" />
          <select value={sort} onChange={(e) => setSort(e.target.value as 'count' | 'alpha')} aria-label="Sort people">
            <option value="count">Most notes</option>
            <option value="alpha">A–Z</option>
          </select>
        </div>
      </header>
      {graph && !groups.length && <p className="muted">{q ? 'No one by that name.' : 'No people in your notes yet.'}</p>}
      {groups.map((g) => (
        <section key={g.label} className="tag-group">
          <h2 className="section-h">
            {g.label} <span className="people-group-count">{g.list.length}</span>
          </h2>
          <div className="tag-grid">
            {g.list.map((p) => (
              <div key={p.key} className="tag-card person-card">
                <div className="tag-card-head">
                  <span className="person-card-name">
                    <PersonStar name={p.name} />
                    <a href={href({ person: p.key })}>{p.name}</a>
                  </span>
                  <span className="tag-card-count">{p.count}</span>
                </div>
                <div className="tag-bar">
                  <i style={{ width: `${(p.count / max) * 100}%` }} />
                </div>
                <div className="person-card-meta">
                  {[p.appears.length && `speaks in ${p.appears.length}`, p.mentioned.length && `mentioned in ${p.mentioned.length}`].filter(Boolean).join(' · ') || 'Not in any notes yet'}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
