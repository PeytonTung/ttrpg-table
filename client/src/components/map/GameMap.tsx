import { useRef, useEffect, useState, useCallback } from 'react';
import { useMapStore } from '../../stores/mapStore';
import type { MapToken } from '../../stores/mapStore';
import { generateId } from '../../utils/id';

export function GameMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{
    tokenId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const {
    gridSize,
    gridType,
    gridColor,
    showGrid,
    backgroundUrl,
    tokens,
    selectedTokenId,
    selectToken,
    moveToken,
    addToken,
    panX,
    panY,
    zoom,
    setPan,
    setZoom,
  } = useMapStore();

  // Draw the map
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, width, height);

    // Apply zoom and pan
    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    // Draw background image if set
    if (backgroundUrl) {
      const img = new Image();
      img.src = backgroundUrl;
      if (img.complete) {
        ctx.drawImage(img, 0, 0);
      }
    }

    // Draw grid
    if (showGrid) {
      const cols = Math.ceil(width / gridSize) + 2;
      const rows = Math.ceil(height / gridSize) + 2;
      const offsetX = panX % gridSize;
      const offsetY = panY % gridSize;

      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 0.5;

      if (gridType === 'square') {
        for (let i = -1; i <= cols; i++) {
          const x = i * gridSize - (offsetX < 0 ? offsetX + gridSize : offsetX) / zoom;
          ctx.beginPath();
          ctx.moveTo(x, -gridSize);
          ctx.lineTo(x, rows * gridSize);
          ctx.stroke();
        }
        for (let j = -1; j <= rows; j++) {
          const y = j * gridSize - (offsetY < 0 ? offsetY + gridSize : offsetY) / zoom;
          ctx.beginPath();
          ctx.moveTo(-gridSize, y);
          ctx.lineTo(cols * gridSize, y);
          ctx.stroke();
        }
      }
    }

    // Draw tokens
    for (const token of tokens) {
      const tx = token.x * gridSize + gridSize / 2;
      const ty = token.y * gridSize + gridSize / 2;
      const radius = (token.size * gridSize) / 2 - 2;

      // Token circle
      ctx.beginPath();
      ctx.arc(tx, ty, radius, 0, Math.PI * 2);
      ctx.fillStyle = token.color + 'CC';
      ctx.fill();

      // Selection ring
      if (token.id === selectedTokenId) {
        ctx.strokeStyle = '#d4a017';
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = '#ffffff33';
        ctx.lineWidth = 1;
      }
      ctx.stroke();

      // Token label
      ctx.fillStyle = '#fff';
      ctx.font = `${Math.max(10, radius / 2)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        token.name.slice(0, 3),
        tx,
        ty
      );
    }

    ctx.restore();
  }, [
    gridSize,
    gridType,
    gridColor,
    showGrid,
    backgroundUrl,
    tokens,
    selectedTokenId,
    panX,
    panY,
    zoom,
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => draw();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [draw]);

  // Convert screen coords to grid coords
  const screenToGrid = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left - panX) / zoom;
    const y = (clientY - rect.top - panY) / zoom;
    return {
      x: Math.floor(x / gridSize),
      y: Math.floor(y / gridSize),
    };
  };

  // Find token at position
  const findTokenAt = (gridX: number, gridY: number): MapToken | undefined => {
    return tokens.find(
      (t) =>
        Math.abs(t.x - gridX) < t.size &&
        Math.abs(t.y - gridY) < t.size
    );
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.altKey) {
      // Middle mouse or Alt+Click = pan
      setIsPanning(true);
      setPanStart({ x: e.clientX - panX, y: e.clientY - panY });
      return;
    }

    const grid = screenToGrid(e.clientX, e.clientY);
    const token = findTokenAt(grid.x, grid.y);

    if (token) {
      selectToken(token.id);
      setDragging({
        tokenId: token.id,
        offsetX: token.x - grid.x,
        offsetY: token.y - grid.y,
      });
    } else {
      selectToken(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan(e.clientX - panStart.x, e.clientY - panStart.y);
      return;
    }

    if (dragging) {
      const grid = screenToGrid(e.clientX, e.clientY);
      moveToken(
        dragging.tokenId,
        grid.x + dragging.offsetX,
        grid.y + dragging.offsetY
      );
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(zoom + delta);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    const grid = screenToGrid(e.clientX, e.clientY);
    const existing = findTokenAt(grid.x, grid.y);
    if (existing) return;

    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    addToken({
      id: generateId(),
      name: 'Token',
      x: grid.x,
      y: grid.y,
      color,
      size: 1,
      isPlayer: false,
      visible: true,
    });
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* Map controls */}
      <div className="absolute bottom-3 right-3 flex gap-1">
        <button
          onClick={() => setZoom(zoom + 0.1)}
          className="w-8 h-8 bg-gray-800/80 rounded flex items-center justify-center
                     text-gray-400 hover:text-gray-200 text-lg"
        >
          +
        </button>
        <button
          onClick={() => setZoom(zoom - 0.1)}
          className="w-8 h-8 bg-gray-800/80 rounded flex items-center justify-center
                     text-gray-400 hover:text-gray-200 text-lg"
        >
          -
        </button>
      </div>

      <div className="absolute top-3 left-3 text-xs text-gray-600 bg-gray-900/80 px-2 py-1 rounded">
        双击添加Token · 滚轮缩放 · Alt+拖拽平移
      </div>
    </div>
  );
}
