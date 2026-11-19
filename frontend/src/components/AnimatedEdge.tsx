import React from 'react';
import { BaseEdge, EdgeProps, getBezierPath } from '@xyflow/react';

export const AnimatedEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}) => {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetPosition,
    targetX,
    targetY,
  });

  const isActive = (data as any)?.isActive;
  const isCompleted = (data as any)?.isCompleted;

  let strokeColor = '#334155'; // subtle slate-700
  let strokeDasharray = '5,5';
  let animationClass = '';

  if (isActive) {
    strokeColor = '#6366F1'; // indigo-500
    strokeDasharray = '8,4';
    animationClass = 'animate-[dash_1s_linear_infinite]';
  } else if (isCompleted) {
    strokeColor = '#10B981'; // emerald-500
    strokeDasharray = 'none';
  }

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth: isActive ? 2.5 : 1.8,
          strokeDasharray,
        }}
        className={animationClass}
      />
      {isActive && (
        <circle r="3.5" fill="#818CF8">
          <animateMotion dur="1.5s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
};
