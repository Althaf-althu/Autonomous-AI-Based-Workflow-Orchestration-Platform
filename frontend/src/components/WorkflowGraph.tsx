import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  MarkerType,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';

import { Task } from '../types';
import { TaskNode } from './TaskNode';
import { AnimatedEdge } from './AnimatedEdge';

interface WorkflowGraphProps {
  tasks: Task[];
  selectedTask: Task | null;
  onSelectTask: (task: Task) => void;
}

const nodeTypes = {
  taskNode: TaskNode,
};

const edgeTypes = {
  animatedEdge: AnimatedEdge,
};

// Compute Dagre layout
function getLayoutedElements(tasks: Task[], selectedTask: Task | null, onSelect: (task: Task) => void) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const nodeWidth = 280;
  const nodeHeight = 130;

  dagreGraph.setGraph({ rankdir: 'LR', nodesep: 50, ranksep: 90 });

  tasks.forEach((task) => {
    dagreGraph.setNode(task.id, { width: nodeWidth, height: nodeHeight });
  });

  const edges: Edge[] = [];
  tasks.forEach((task) => {
    task.depends_on.forEach((depId) => {
      dagreGraph.setEdge(depId, task.id);
      
      const upstream = tasks.find((t) => t.id === depId);
      const isUpstreamRunning = upstream?.status === 'running';
      const isUpstreamCompleted = upstream?.status === 'completed';

      edges.push({
        id: `${depId}->${task.id}`,
        source: depId,
        target: task.id,
        type: 'animatedEdge',
        markerEnd: { type: MarkerType.ArrowClosed, color: isUpstreamCompleted ? '#C28E52' : '#473B30' },
        data: {
          isActive: isUpstreamRunning || task.status === 'running',
          isCompleted: isUpstreamCompleted && task.status === 'completed',
        },
      });
    });
  });

  dagre.layout(dagreGraph);

  const nodes: Node[] = tasks.map((task) => {
    const nodeWithPosition = dagreGraph.node(task.id);
    return {
      id: task.id,
      type: 'taskNode',
      position: {
        x: nodeWithPosition ? nodeWithPosition.x - nodeWidth / 2 : 0,
        y: nodeWithPosition ? nodeWithPosition.y - nodeHeight / 2 : 0,
      },
      data: {
        task,
        isSelected: selectedTask?.id === task.id,
        onSelect,
      },
    };
  });

  return { nodes, edges };
}

export const WorkflowGraph: React.FC<WorkflowGraphProps> = ({
  tasks,
  selectedTask,
  onSelectTask,
}) => {
  const { nodes, edges } = useMemo(() => {
    return getLayoutedElements(tasks, selectedTask, onSelectTask);
  }, [tasks, selectedTask, onSelectTask]);

  return (
    <div className="w-full h-full relative bg-[#0C0A08]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={1.5}
        zoomOnScroll={false}
        zoomOnPinch={true}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        {/* Subtle white & light brown dots mimicking spotted deer coat */}
        <Background variant={BackgroundVariant.Dots} gap={28} size={1.5} color="rgba(194, 142, 82, 0.18)" />
        <Controls className="!bg-[#14100C] !border-[#241C15] !text-[#DEB887] fill-[#DEB887] !rounded-lg" />
        <MiniMap
          nodeColor={(n: any) => {
            const status = n.data?.task?.status;
            if (status === 'completed') return '#3F8A58';
            if (status === 'running') return '#DEB887';
            if (status === 'waiting_approval') return '#C28E52';
            if (status === 'failed') return '#C85547';
            return '#261E17';
          }}
          className="!bg-[#120E0B] !border-[#241C15] !rounded-xl"
          maskColor="rgba(12, 10, 8, 0.85)"
        />
      </ReactFlow>
    </div>
  );
};
