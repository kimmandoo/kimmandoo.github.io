'use client';

import { useMemo, useRef, useState } from 'react';
import type { PostGraph as PostGraphData } from '@/lib/postGraph';
import type { PositionedPostGraphNode } from '@/lib/postGraphLayout';

export function PostGraph({ graph, positions }: { graph: PostGraphData; positions: PositionedPostGraphNode[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [pointerType, setPointerType] = useState('');
  // Reuse server positions: force calculations can differ slightly between JS engines.
  const { nodes, byId, neighbors, links, linked, groups } = useMemo(() => {
    const nodes = positions;
    const byId = new Map(nodes.map(node => [node.id, node]));
    const neighbors = new Map(nodes.map(node => [node.id, new Set<string>()]));
    for (const edge of graph.edges) {
      neighbors.get(edge.source)?.add(edge.target);
      neighbors.get(edge.target)?.add(edge.source);
    }
    const links = graph.edges.filter(edge => edge.kind === 'link');
    const linked = new Set(links.flatMap(edge => [edge.source, edge.target]));
    // Categories are drawn as a shaded area with spokes instead of every pairwise edge.
    const members = new Map<string, PositionedPostGraphNode[]>();
    for (const node of nodes) {
      if (node.category) members.set(node.category, [...(members.get(node.category) ?? []), node]);
    }
    const groups = [...members].filter(([, group]) => group.length > 1).map(([name, group]) => {
      const x = group.reduce((sum, node) => sum + node.x, 0) / group.length;
      const y = group.reduce((sum, node) => sum + node.y, 0) / group.length;
      const r = Math.max(...group.map(node => Math.hypot(node.x - x, node.y - y))) + 8;
      return { name, x, y, r, members: group };
    });
    return { nodes, byId, neighbors, links, linked, groups };
  }, [graph, positions]);
  const activeNode = active ? byId.get(active) : undefined;

  function renderGraph(labels: boolean) {
    return (
      <div
        onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(null); }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(null); }}
      >
        <svg className="post-graph-svg" viewBox="0 0 320 280" role="group" aria-label="게시글 연결 그래프">
          <g aria-hidden="true">
            {groups.map(group => {
              const isActive = activeNode?.category === group.name;
              return (
                <g key={group.name} className={`post-graph-group${isActive ? ' is-active' : ''}`}>
                  <circle cx={group.x} cy={group.y} r={group.r} />
                  {group.members.map(node => <line key={node.id} x1={group.x} y1={group.y} x2={node.x} y2={node.y} />)}
                  {labels && <text x={group.x} y={group.y - group.r - 4} textAnchor="middle">{group.name}</text>}
                </g>
              );
            })}
            {links.map(edge => {
              const source = byId.get(edge.source)!;
              const target = byId.get(edge.target)!;
              // A slight bend separates links from the straight category spokes.
              const cx = (source.x + target.x) / 2 - (target.y - source.y) * 0.2;
              const cy = (source.y + target.y) / 2 + (target.x - source.x) * 0.2;
              return <path key={JSON.stringify([edge.source, edge.target])} d={`M${source.x} ${source.y}Q${cx} ${cy} ${target.x} ${target.y}`} className={`post-graph-link${active === edge.source || active === edge.target ? ' is-active' : ''}`} />;
            })}
          </g>
          {nodes.map(node => (
            <a key={node.id} href={`${node.href}/`} aria-label={node.title}
              onPointerDown={event => setPointerType(event.pointerType)}
              onClick={event => {
                if (pointerType !== 'touch' || event.detail === 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                setActive(node.id);
              }}
              onMouseEnter={() => setActive(node.id)} onFocus={() => setActive(node.id)}
              className={active === node.id ? 'is-selected' : active && neighbors.get(active)?.has(node.id) ? 'is-active' : undefined}>
              <title>{node.title}</title>
              <circle cx={node.x} cy={node.y} r="11" fill="transparent" />
              {active === node.id && <circle className="post-graph-halo" cx={node.x} cy={node.y} r="8.5" />}
              <circle className={`post-graph-dot${linked.has(node.id) ? ' is-linked' : ''}`} cx={node.x} cy={node.y} r={linked.has(node.id) ? 4 : 3.25} />
            </a>
          ))}
        </svg>
        <p className="post-graph-selection">
          {activeNode
            ? <a href={`${activeNode.href}/`}>{activeNode.category && <span className="post-graph-selection-category">{activeNode.category}</span>}{activeNode.title} <span aria-hidden="true">→</span></a>
            : '점을 선택하면 글 제목을 볼 수 있어요.'}
        </p>
      </div>
    );
  }

  function renderHeading(expanded: boolean) {
    return (
      <div className="post-graph-heading">
        <div>
          <h2>글 연결</h2>
          <p className="post-graph-caption">{nodes.length}개 글 · {graph.edges.length}개 연결</p>
        </div>
        {nodes.length > 0 && <button type="button" className="post-graph-expand"
          aria-label={expanded ? '그래프 닫기' : '글 연결 그래프 크게 보기'}
          onClick={() => {
            if (expanded) dialog.current?.close();
            else { setActive(null); dialog.current?.showModal(); }
          }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d={expanded ? 'M6 6l12 12M18 6L6 18' : 'M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7'} />
          </svg>
        </button>}
      </div>
    );
  }

  const legend = (
    <p className="post-graph-legend">
      <span>본문 링크</span><span>같은 카테고리</span>
    </p>
  );

  return (
    <section className="post-graph" aria-label="글 연결">
      {renderHeading(false)}
      {nodes.length > 0 && legend}
      {nodes.length ? renderGraph(false) : <p className="post-graph-selection">아직 공개된 글이 없습니다.</p>}
      <dialog ref={dialog} className="post-graph-dialog" aria-label="전체 게시글 연결 그래프" onClose={() => setActive(null)}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
            event.currentTarget.close();
          }
        }}>
        {renderHeading(true)}
        {legend}
        {renderGraph(true)}
      </dialog>
    </section>
  );
}
