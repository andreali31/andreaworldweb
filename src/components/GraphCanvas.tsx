import { useEffect, useMemo, useRef } from "react";
import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import Sigma from "sigma";
import { EDGE_COLORS, ROOT_NODE_ID } from "../lib/constants";
import { useGraphStore } from "../store/useGraphStore";
import type { FilterState, GraphDocument, PersonNode } from "../types";

const NODE_BASE_COLOR = "#8da0ff";
const ROOT_COLOR = "#f4fbff";

function matchesFilters(node: PersonNode, filters: FilterState, searchQuery: string): boolean {
  const matchesType = filters.type === "all" || node.type === filters.type;
  const matchesInterest =
    !filters.interest || node.interests.includes(filters.interest);
  const query = searchQuery.trim().toLowerCase();
  const matchesSearch =
    !query ||
    node.name.toLowerCase().includes(query) ||
    node.background.toLowerCase().includes(query);
  return matchesType && matchesInterest && matchesSearch;
}

function buildGraph(document: GraphDocument): Graph {
  const graph = new Graph({ multi: false, type: "directed" });

  document.nodes.forEach((node, index) => {
    const angle = (index / Math.max(document.nodes.length, 1)) * Math.PI * 2;
    graph.addNode(node.id, {
      label: node.name,
      x: node.position?.x ?? (node.isRoot ? 0 : Math.cos(angle) * (2 + index * 0.15)),
      y: node.position?.y ?? (node.isRoot ? 0 : Math.sin(angle) * (2 + index * 0.15)),
      size: node.isRoot ? 18 : 9,
      color: node.isRoot ? ROOT_COLOR : NODE_BASE_COLOR,
      type: "circle",
      zIndex: node.isRoot ? 6 : 3,
    });
  });

  const missingLayout = document.nodes.some((node) => !node.position);
  if (missingLayout && document.nodes.length > 2) {
    forceAtlas2.assign(graph, {
      iterations: 180,
      settings: {
        ...forceAtlas2.inferSettings(graph),
        gravity: 0.08,
        scalingRatio: 8,
        strongGravityMode: true,
        slowDown: 2,
      },
    });
  }

  if (graph.hasNode(ROOT_NODE_ID)) {
    graph.setNodeAttribute(ROOT_NODE_ID, "x", 0);
    graph.setNodeAttribute(ROOT_NODE_ID, "y", 0);
  }

  document.edges.forEach((edge) => {
    if (!graph.hasNode(edge.source) || !graph.hasNode(edge.target)) {
      return;
    }
    graph.addEdgeWithKey(edge.id, edge.source, edge.target, {
      size: edge.weight === 1 ? 2.8 : edge.weight === 0.5 ? 1.9 : 1.6,
      color: EDGE_COLORS[edge.weight],
      label: `${edge.weight}`,
      type: "arrow",
    });
  });

  return graph;
}

export function GraphCanvas(): JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sigmaRef = useRef<Sigma | null>(null);
  const graphRef = useRef<Graph | null>(null);

  const {
    document,
    searchQuery,
    filters,
    selectedNodeId,
    selectedEdgeId,
    hoveredNodeId,
    selectNode,
    selectEdge,
    setHoveredNodeId,
  } = useGraphStore((state) => ({
    document: state.document,
    searchQuery: state.searchQuery,
    filters: state.filters,
    selectedNodeId: state.selectedNodeId,
    selectedEdgeId: state.selectedEdgeId,
    hoveredNodeId: state.hoveredNodeId,
    selectNode: state.selectNode,
    selectEdge: state.selectEdge,
    setHoveredNodeId: state.setHoveredNodeId,
  }));

  const matchingNodeIds = useMemo(
    () =>
      new Set(
        document.nodes
          .filter((node) => matchesFilters(node, filters, searchQuery))
          .map((node) => node.id),
      ),
    [document.nodes, filters, searchQuery],
  );

  useEffect(() => {
    if (!containerRef.current || sigmaRef.current) return;

    const graph = buildGraph(document);
    const renderer = new Sigma(graph, containerRef.current, {
      renderEdgeLabels: false,
      defaultEdgeType: "arrow",
      minCameraRatio: 0.08,
      maxCameraRatio: 2.5,
      labelDensity: 0.05,
      labelGridCellSize: 120,
      labelRenderedSizeThreshold: 8,
      zIndex: true,
      defaultDrawNodeLabel: (context, data, settings) => {
        context.font = `500 12px ${settings.labelFont}`;
        context.fillStyle = "rgba(234, 239, 255, 0.86)";
        context.fillText(data.label, data.x + data.size + 5, data.y + 4);
      },
    });

    renderer.on("clickNode", ({ node }) => selectNode(node));
    renderer.on("clickEdge", ({ edge }) => selectEdge(edge));
    renderer.on("clickStage", () => {
      selectNode(null);
      selectEdge(null);
    });
    renderer.on("enterNode", ({ node }) => setHoveredNodeId(node));
    renderer.on("leaveNode", () => setHoveredNodeId(null));

    sigmaRef.current = renderer;
    graphRef.current = graph;

    return () => {
      renderer.kill();
      sigmaRef.current = null;
      graphRef.current = null;
    };
  }, [document, selectEdge, selectNode, setHoveredNodeId]);

  useEffect(() => {
    const renderer = sigmaRef.current;
    if (!renderer || !containerRef.current) return;

    const graph = buildGraph(document);
    renderer.setGraph(graph);
    graphRef.current = graph;
  }, [document]);

  useEffect(() => {
    const renderer = sigmaRef.current;
    const graph = graphRef.current;
    if (!renderer || !graph) return;

    const relatedNodes = new Set<string>();
    const relatedEdges = new Set<string>();
    const focalNodeId =
      hoveredNodeId ??
      selectedNodeId ??
      (selectedEdgeId ? graph.extremities(selectedEdgeId)[0] : null);

    if (focalNodeId && graph.hasNode(focalNodeId)) {
      relatedNodes.add(focalNodeId);
      graph.forEachNeighbor(focalNodeId, (neighbor) => relatedNodes.add(neighbor));
      graph.forEachEdge(focalNodeId, (edge) => relatedEdges.add(edge));
    }

    if (selectedEdgeId && graph.hasEdge(selectedEdgeId)) {
      const [source, target] = graph.extremities(selectedEdgeId);
      relatedNodes.add(source);
      relatedNodes.add(target);
      relatedEdges.add(selectedEdgeId);
    }

    renderer.setSetting("nodeReducer", (node, data) => {
      const isMatch = matchingNodeIds.has(node);
      const isFocused =
        node === selectedNodeId ||
        node === hoveredNodeId ||
        relatedNodes.has(node) ||
        node === ROOT_NODE_ID;

      return {
        ...data,
        color:
          node === ROOT_NODE_ID
            ? ROOT_COLOR
            : isMatch
              ? data.color
              : "rgba(89, 101, 150, 0.18)",
        size: node === selectedNodeId ? data.size * 1.35 : data.size,
        forceLabel:
          node === ROOT_NODE_ID ||
          node === selectedNodeId ||
          (renderer.getCamera().ratio < 0.55 && isFocused),
        label: isMatch || isFocused ? data.label : "",
        zIndex: isFocused ? 9 : data.zIndex,
      };
    });

    renderer.setSetting("edgeReducer", (edge, data) => {
      const isVisible =
        relatedEdges.size === 0 || relatedEdges.has(edge) || edge === selectedEdgeId;
      const [source, target] = graph.extremities(edge);
      const sourceMatch = matchingNodeIds.has(source);
      const targetMatch = matchingNodeIds.has(target);

      return {
        ...data,
        color:
          isVisible && sourceMatch && targetMatch ? data.color : "rgba(110, 119, 152, 0.14)",
        hidden: filters.weight !== "all" && data.label !== `${filters.weight}`,
        size: edge === selectedEdgeId ? data.size * 1.4 : data.size,
      };
    });

    renderer.refresh();
  }, [filters.weight, hoveredNodeId, matchingNodeIds, selectedEdgeId, selectedNodeId]);

  useEffect(() => {
    const renderer = sigmaRef.current;
    const graph = graphRef.current;
    if (!renderer || !graph || !selectedNodeId || !graph.hasNode(selectedNodeId)) return;
    const camera = renderer.getCamera();
    const attributes = graph.getNodeAttributes(selectedNodeId) as { x: number; y: number };
    camera.animate({ x: attributes.x, y: attributes.y, ratio: 0.35 }, {
      duration: 500,
    });
  }, [selectedNodeId]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) return;
    const match = document.nodes.find((node) =>
      node.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
    );
    if (match) {
      selectNode(match.id);
    }
  }, [document.nodes, searchQuery, selectNode]);

  return <div ref={containerRef} className="graph-canvas" />;
}
