import React, { useMemo } from 'react';
import { createQrMatrix, qrToSvgPath } from '../utils/qrCode';

export default function QrCodeSvg({
  value = '',
  size = 200,
  fgColor = '#171717',
  bgColor = '#FFFFFF',
  className = '',
}) {
  const { path, matrixSize } = useMemo(() => {
    try {
      if (!value) return { path: '', matrixSize: 21 };
      const matrix = createQrMatrix(value);
      const { path, size } = qrToSvgPath(matrix);
      return { path, matrixSize: size };
    } catch (e) {
      console.error('QR generation error:', e);
      return { path: '', matrixSize: 21 };
    }
  }, [value]);

  if (!value) return null;

  return (
    <div
      className={className}
      style={{
        display: 'inline-block',
        backgroundColor: bgColor,
        padding: '12px',
        borderRadius: '12px',
        boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
      }}
    >
      <svg
        viewBox={`0 0 ${matrixSize} ${matrixSize}`}
        width={size}
        height={size}
        style={{ display: 'block', shapeRendering: 'crispEdges' }}
      >
        <rect width={matrixSize} height={matrixSize} fill={bgColor} />
        <path d={path} fill={fgColor} />
      </svg>
    </div>
  );
}

