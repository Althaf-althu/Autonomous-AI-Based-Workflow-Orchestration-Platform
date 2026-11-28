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

  // Notosan Twilight & Sunset Mountain Palette: Deep twilight stroke, golden sunset glow
  let strokeColor = '#362752'; // subtle deep twilight purple
  let strokeDasharray = '5,5';
  let animationClass = '';

  if (isActive) {
    strokeColor = '#F5B35C'; // warm golden mountain sunlight
    strokeDasharray = '8,4';
    animationClass = 'animate-[dash_1s_linear_infinite]';
  } else if (isCompleted) {
    strokeColor = '#4EAA77'; // emerald mountain forest green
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
        /* Luminous golden-white light particle flowing along the edge */
        <circle r="4" fill="#FFFFFF" filter="drop-shadow(0 0 6px rgba(245,179,92,0.9))">
          <animateMotion dur="1.3s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
};
