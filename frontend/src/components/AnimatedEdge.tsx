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

  // Spotted Deer Palette: Warm Charcoal, Golden Fawn, and Crisp White spots
  let strokeColor = '#383027'; // subtle warm espresso-charcoal
  let strokeDasharray = '5,5';
  let animationClass = '';

  if (isActive) {
    strokeColor = '#DEB887'; // warm golden fawn
    strokeDasharray = '8,4';
    animationClass = 'animate-[dash_1s_linear_infinite]';
  } else if (isCompleted) {
    strokeColor = '#C28E52'; // deer fawn tan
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
        /* White spot moving forward along the path */
        <circle r="4" fill="#FFFFFF" filter="drop-shadow(0 0 4px rgba(255,255,255,0.8))">
          <animateMotion dur="1.4s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
};
