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
        markerEnd: { type: MarkerType.ArrowClosed, color: isUpstreamCompleted ? '#4EAA77' : '#523B7D' },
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
    <div className="w-full h-full relative bg-[#0E0917]">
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
        {/* Subtle sunset starlight dots across deep twilight canvas */}
        <Background variant={BackgroundVariant.Dots} gap={28} size={1.5} color="rgba(245, 179, 92, 0.16)" />
        <Controls className="!bg-[#1B132C] !border-[#362752] !text-[#F5B35C] fill-[#F5B35C]" />
        <MiniMap
          nodeColor={(n: any) => {
            const status = n.data?.task?.status;
            if (status === 'completed') return '#4EAA77';
            if (status === 'running') return '#F5B35C';
            if (status === 'waiting_approval') return '#E87459';
            if (status === 'failed') return '#D8585C';
            return '#362752';
          }}
          className="!bg-[#150F22] !border-[#362752] !rounded-xl"
          maskColor="rgba(14, 9, 23, 0.8)"
        />
      </ReactFlow>
    </div>
  );
};
