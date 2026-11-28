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

  // Spotted Deer Palette: Deep warm espresso stroke, golden fawn flow, white spots
  let strokeColor = '#382E25'; // subtle warm espresso
  let strokeDasharray = '5,5';
  let animationClass = '';

  if (isActive) {
    strokeColor = '#DEB887'; // soft golden fawn light brown
    strokeDasharray = '8,4';
    animationClass = 'animate-[dash_1s_linear_infinite]';
  } else if (isCompleted) {
    strokeColor = '#C28E52'; // rich deer fawn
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
        /* White spotted dot moving forward along the path (like the spots on a deer) */
        <circle r="4" fill="#FFFFFF" filter="drop-shadow(0 0 5px rgba(255,255,255,0.9))">
          <animateMotion dur="1.3s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  );
};
