"use client";

import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import ReactFlow, {
  Background,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  NodeProps,
  Edge,
  Node,
  ReactFlowInstance,
  getBezierPath,
  EdgeProps,
  BaseEdge,
} from "reactflow";
import "reactflow/dist/style.css";
import dagre from "dagre";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Expand,
  Shrink,
  Play,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import type { ImmersiveContent, ContentBlock } from "@/types/immersive-content";

// ── Types ───────────────────────────────────────────────────

type NodeLevel = "root" | "chapter" | "objective" | "concept" | "detail";

interface MindmapNode {
  id: string;
  label: string;
  level: NodeLevel;
  children: MindmapNode[];
  sectionIndex?: number;
  completed?: boolean;
}

export interface MindmapViewProps {
  content: ImmersiveContent | null;
  completedPages?: Set<string>;
  onNavigate?: (sectionIndex: number) => void;
}

// ── Build tree ──────────────────────────────────────────────

function buildMindmapTree(
  content: ImmersiveContent,
  completedPages?: Set<string>
): MindmapNode {
  const root: MindmapNode = {
    id: "root",
    label: content.title,
    level: "root",
    children: [],
  };

  content.sections.forEach((section, sIdx) => {
    const chapterId = `ch-${sIdx}`;
    const isCompleted = completedPages
      ? Array.from(completedPages).some((p) => p.startsWith(section.id))
      : false;

    const chapterNode: MindmapNode = {
      id: chapterId,
      label: section.title,
      level: "chapter",
      children: [],
      sectionIndex: sIdx,
      completed: isCompleted,
    };

    // L2: learning objectives — full text, no truncation
    section.learning_objectives?.forEach((obj, oIdx) => {
      chapterNode.children.push({
        id: `${chapterId}-obj-${oIdx}`,
        label: obj,
        level: "objective",
        children: [],
        sectionIndex: sIdx,
      });
    });

    // L3: key concepts → L4: definition
    section.blocks.forEach((block: ContentBlock, bIdx: number) => {
      if (block.type === "key_concept") {
        const conceptId = `${chapterId}-kc-${bIdx}`;
        const conceptNode: MindmapNode = {
          id: conceptId,
          label: block.term,
          level: "concept",
          children: [],
          sectionIndex: sIdx,
        };
        if (block.definition) {
          conceptNode.children.push({
            id: `${conceptId}-def`,
            label: block.definition,
            level: "detail",
            children: [],
          });
        }
        chapterNode.children.push(conceptNode);
      }
    });

    root.children.push(chapterNode);
  });

  return root;
}

// ── Visible graph from tree + expanded state ────────────────

function getVisibleGraph(
  tree: MindmapNode,
  expandedIds: Set<string>
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  function walk(node: MindmapNode, parentId?: string) {
    const dims = nodeDims(node.level, node.label);

    nodes.push({
      id: node.id,
      type: node.level,
      position: { x: 0, y: 0 },
      data: {
        label: node.label,
        hasChildren: node.children.length > 0,
        expanded: expandedIds.has(node.id),
        completed: node.completed,
        sectionIndex: node.sectionIndex,
        childCount: node.children.length,
      },
      style: { width: dims.w, height: dims.h },
    });

    if (parentId) {
      edges.push({
        id: `e-${parentId}-${node.id}`,
        source: parentId,
        target: node.id,
        type: "mindmapEdge",
      });
    }

    if (expandedIds.has(node.id)) {
      node.children.forEach((child) => walk(child, node.id));
    }
  }

  walk(tree);
  return { nodes, edges };
}

// Estimate node dimensions — allow wrapping, no truncation
function nodeDims(level: NodeLevel, label: string): { w: number; h: number } {
  switch (level) {
    case "root": {
      // ~14px font, max-width 240, allow 2 lines
      const lines = Math.ceil(label.length / 22);
      return { w: 240, h: Math.max(52, 32 + lines * 22) };
    }
    case "chapter": {
      const lines = Math.ceil(label.length / 20);
      return { w: 220, h: Math.max(48, 28 + lines * 20) };
    }
    case "objective": {
      const lines = Math.ceil(label.length / 28);
      return { w: 240, h: Math.max(40, 20 + Math.min(lines, 3) * 18) };
    }
    case "concept": {
      const lines = Math.ceil(label.length / 22);
      return { w: 200, h: Math.max(40, 24 + Math.min(lines, 2) * 18) };
    }
    case "detail": {
      const lines = Math.ceil(label.length / 30);
      return { w: 240, h: Math.max(44, 20 + Math.min(lines, 4) * 16) };
    }
  }
}

// ── Custom edge — uniform light gray ────────────────────────

function MindmapEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition,
}: EdgeProps) {
  const [path] = getBezierPath({
    sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition,
    curvature: 0.35,
  });
  return (
    <BaseEdge
      id={id}
      path={path}
      style={{
        stroke: "#D1D5DB",
        strokeWidth: 1.5,
        strokeLinecap: "round",
      }}
    />
  );
}

const edgeTypes = { mindmapEdge: MindmapEdge };

// ── Dagre layout ────────────────────────────────────────────

function applyDagreLayout(nodes: Node[], edges: Edge[]): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "LR", nodesep: 40, ranksep: 120, marginx: 60, marginy: 60 });

  nodes.forEach((n) => {
    g.setNode(n.id, {
      width: (n.style?.width as number) || 200,
      height: (n.style?.height as number) || 44,
    });
  });
  edges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    const w = (n.style?.width as number) || 200;
    const h = (n.style?.height as number) || 44;
    return { ...n, position: { x: pos.x - w / 2, y: pos.y - h / 2 } };
  });
}

// ── Toggle button ───────────────────────────────────────────

function ToggleBtn({
  expanded,
  count,
  accentColor,
  onClick,
}: {
  expanded: boolean;
  count: number;
  accentColor: string;
  onClick: (e: React.MouseEvent) => void;
}) {
  return (
    <div className="flex items-center gap-1 ml-auto flex-shrink-0">
      {!expanded && (
        <span className="text-[11px] font-semibold" style={{ color: accentColor }}>
          {count}
        </span>
      )}
      <button
        onClick={onClick}
        className="w-[22px] h-[22px] rounded-full flex items-center justify-center transition-all duration-200 hover:scale-[1.15] hover:shadow-md"
        style={{ backgroundColor: accentColor }}
      >
        {expanded ? (
          <ChevronDown className="w-3 h-3 text-white" />
        ) : (
          <Play className="w-2.5 h-2.5 text-white ml-0.5" />
        )}
      </button>
    </div>
  );
}

// ── Root Node — dark slate ───────────────────────────────────

function RootNode({ data }: NodeProps) {
  return (
    <div
      className="rounded-2xl px-5 py-3 text-center"
      style={{
        backgroundColor: "#1E293B",
        boxShadow: "0 8px 24px rgba(30, 41, 59, 0.2)",
      }}
    >
      <Handle type="source" position={Position.Right} className="!w-0 !h-0 !bg-transparent !border-0" />
      <div className="flex items-center justify-center gap-2">
        <span className="text-base">✨</span>
        <span className="text-white font-bold text-[14px] leading-snug">{data.label}</span>
      </div>
    </div>
  );
}

// ── Chapter Node — blue ─────────────────────────────────────

function ChapterNode({ data }: NodeProps) {
  const done = data.completed;
  const bg = done ? "#ECFDF5" : "#F0F5FF";
  const border = done ? "#6EE7B7" : "#BFDBFE";
  const textColor = done ? "#065F46" : "#1E40AF";
  const accent = done ? "#059669" : "#3B82F6";

  return (
    <div
      className="rounded-xl px-3.5 py-2.5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2.5"
      style={{
        backgroundColor: bg,
        border: `1.5px solid ${border}`,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      }}
    >
      <Handle type="target" position={Position.Left} className="!w-0 !h-0 !bg-transparent !border-0" />
      <Handle type="source" position={Position.Right} className="!w-0 !h-0 !bg-transparent !border-0" />
      {done ? (
        <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: "#059669" }} />
      ) : (
        <span className="text-sm flex-shrink-0">📖</span>
      )}
      <span
        className="text-[13px] font-semibold leading-snug"
        style={{ color: textColor }}
      >
        {data.label}
      </span>
      {data.hasChildren && (
        <ToggleBtn expanded={data.expanded} count={data.childCount} accentColor={accent} onClick={data.onToggle} />
      )}
    </div>
  );
}

// ── Objective Node — orange ─────────────────────────────────

function ObjectiveNode({ data }: NodeProps) {
  return (
    <div
      className="rounded-[10px] px-3 py-2 cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 flex items-start gap-2"
      style={{
        backgroundColor: "#FFF7ED",
        border: "1.5px solid #FED7AA",
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      }}
    >
      <Handle type="target" position={Position.Left} className="!w-0 !h-0 !bg-transparent !border-0" />
      <Handle type="source" position={Position.Right} className="!w-0 !h-0 !bg-transparent !border-0" />
      <span className="text-xs flex-shrink-0 mt-0.5">🎯</span>
      <span className="text-[12px] font-medium leading-snug" style={{ color: "#9A3412" }}>
        {data.label}
      </span>
    </div>
  );
}

// ── Concept Node — green ────────────────────────────────────

function ConceptNode({ data }: NodeProps) {
  return (
    <div
      className="rounded-[10px] px-3 py-2 cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 flex items-center gap-2"
      style={{
        backgroundColor: "#F0FDF4",
        border: "1.5px solid #BBF7D0",
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      }}
    >
      <Handle type="target" position={Position.Left} className="!w-0 !h-0 !bg-transparent !border-0" />
      <Handle type="source" position={Position.Right} className="!w-0 !h-0 !bg-transparent !border-0" />
      <span className="text-xs flex-shrink-0">💡</span>
      <span className="text-[12px] font-semibold leading-snug" style={{ color: "#166534" }}>
        {data.label}
      </span>
      {data.hasChildren && (
        <ToggleBtn expanded={data.expanded} count={data.childCount} accentColor="#22C55E" onClick={data.onToggle} />
      )}
    </div>
  );
}

// ── Detail Node — white card ────────────────────────────────

function DetailNode({ data }: NodeProps) {
  return (
    <div
      className="rounded-lg px-3 py-2"
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E7EB",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <Handle type="target" position={Position.Left} className="!w-0 !h-0 !bg-transparent !border-0" />
      <div className="flex items-start gap-1.5">
        <span className="text-[11px] flex-shrink-0 mt-0.5">📄</span>
        <span className="text-[12px] leading-snug" style={{ color: "#4B5563" }}>
          {data.label}
        </span>
      </div>
    </div>
  );
}

const nodeTypes = {
  root: RootNode,
  chapter: ChapterNode,
  objective: ObjectiveNode,
  concept: ConceptNode,
  detail: DetailNode,
};

// ── Helpers ─────────────────────────────────────────────────

function collectExpandableIds(node: MindmapNode): string[] {
  const ids: string[] = [];
  if (node.children.length > 0) ids.push(node.id);
  node.children.forEach((c) => ids.push(...collectExpandableIds(c)));
  return ids;
}

// ── Main Component ──────────────────────────────────────────

export default function MindmapView({ content, completedPages, onNavigate }: MindmapViewProps) {
  const rfInstance = useRef<ReactFlowInstance | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(["root"]));

  const tree = useMemo(
    () => (content ? buildMindmapTree(content, completedPages) : null),
    [content, completedPages]
  );

  const allExpandableIds = useMemo(
    () => (tree ? collectExpandableIds(tree) : []),
    [tree]
  );

  const toggleNode = useCallback((nodeId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const { layoutNodes, layoutEdges } = useMemo(() => {
    if (!tree) return { layoutNodes: [], layoutEdges: [] };
    const { nodes, edges } = getVisibleGraph(tree, expandedIds);

    const nodesWithCallbacks = nodes.map((n) => ({
      ...n,
      data: {
        ...n.data,
        onToggle: (e: React.MouseEvent) => {
          e.stopPropagation();
          toggleNode(n.id);
        },
      },
    }));

    const laid = applyDagreLayout(nodesWithCallbacks, edges);
    return { layoutNodes: laid, layoutEdges: edges };
  }, [tree, expandedIds, toggleNode]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutEdges);

  useEffect(() => {
    setNodes(layoutNodes);
    setEdges(layoutEdges);
  }, [layoutNodes, layoutEdges, setNodes, setEdges]);

  useEffect(() => {
    const t = setTimeout(() => rfInstance.current?.fitView({ padding: 0.15, duration: 300 }), 60);
    return () => clearTimeout(t);
  }, [layoutNodes]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (node.data.sectionIndex != null && onNavigate) {
        onNavigate(node.data.sectionIndex);
      }
    },
    [onNavigate]
  );

  const expandAll = () => setExpandedIds(new Set(allExpandableIds));
  const collapseAll = () => setExpandedIds(new Set(["root"]));

  if (!content || !tree) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ backgroundColor: "#FAFAF8" }}>
        <span className="text-3xl">🧠</span>
        <p className="text-sm font-medium text-gray-400">Mindmap will appear after content is generated</p>
      </div>
    );
  }

  const ctrlBtn = "bg-white border border-gray-200 text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all duration-150 shadow-sm";

  return (
    <div className="w-full h-full relative font-sans" style={{ backgroundColor: "#FAFAF8" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodeClick={handleNodeClick}
        onInit={(instance) => { rfInstance.current = instance; }}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        className="!bg-transparent"
        minZoom={0.1}
        maxZoom={3}
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#E5E7EB" gap={36} size={0.6} />
      </ReactFlow>

      {/* Top-right: Expand / Collapse */}
      <div className="absolute top-4 right-4 z-10 flex gap-1.5">
        <button
          onClick={expandAll}
          title="Expand all"
          className={`${ctrlBtn} rounded-lg px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5`}
        >
          <Expand className="w-3.5 h-3.5" />
          Expand All
        </button>
        <button
          onClick={collapseAll}
          title="Collapse all"
          className={`${ctrlBtn} rounded-lg px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5`}
        >
          <Shrink className="w-3.5 h-3.5" />
          Collapse
        </button>
      </div>

      {/* Bottom-left: Zoom controls */}
      <div className="absolute bottom-5 left-5 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => rfInstance.current?.fitView({ padding: 0.15, duration: 300 })}
          title="Fit view"
          className={`${ctrlBtn} rounded-lg p-2`}
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <div className="flex flex-col rounded-lg overflow-hidden shadow-sm border border-gray-200">
          <button
            onClick={() => rfInstance.current?.zoomIn({ duration: 200 })}
            title="Zoom in"
            className="bg-white text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-all p-2 border-b border-gray-100"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => rfInstance.current?.zoomOut({ duration: 200 })}
            title="Zoom out"
            className="bg-white text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-all p-2"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom-right: Legend */}
      <div className="absolute bottom-5 right-5 z-10 bg-white rounded-lg border border-gray-200 px-3 py-2 shadow-sm">
        <div className="flex items-center gap-3 text-[10px] text-gray-400 font-medium">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ backgroundColor: "#1E293B" }} /> Root</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ backgroundColor: "#3B82F6" }} /> Chapter</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ backgroundColor: "#F97316" }} /> Objective</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ backgroundColor: "#22C55E" }} /> Concept</span>
        </div>
      </div>
    </div>
  );
}
