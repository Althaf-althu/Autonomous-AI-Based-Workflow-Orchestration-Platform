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
        markerEnd: { type: MarkerType.ArrowClosed, color: isUpstreamCompleted ? '#10B981' : '#475569' },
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
    <div className="w-full h-full relative bg-[#090D16]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.2} color="#1E293B" />
        <Controls className="!bg-[#111827] !border-slate-800 !text-slate-200 fill-slate-200" />
        <MiniMap
          nodeColor={(n: any) => {
            const status = n.data?.task?.status;
            if (status === 'completed') return '#10B981';
            if (status === 'running') return '#6366F1';
            if (status === 'waiting_approval') return '#F59E0B';
            if (status === 'failed') return '#F43F5E';
            return '#334155';
          }}
          className="!bg-[#111827] !border-slate-800 !rounded-lg"
          maskColor="rgba(9, 13, 22, 0.7)"
        />
      </ReactFlow>
    </div>
  );
};
