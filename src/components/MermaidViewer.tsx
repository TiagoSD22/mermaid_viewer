import { useState, useCallback } from 'react';
import { useLazyQuery, gql } from '@apollo/client';
import ReactFlow, { 
  Node, 
  Edge, 
  Controls, 
  Background, 
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { exportToPNG, exportToJPG, exportToPDF } from '@/utils/exportUtils';
import './MermaidViewer.css';

const PARSE_DIAGRAM = gql`
  query ParseDiagram($input: String!) {
    parseDiagram(input: $input) {
      entities {
        id
        label
        type
      }
      connections {
        id
        source
        target
        label
      }
    }
  }
`;

const MermaidViewer = () => {
  const [mermaidInput, setMermaidInput] = useState('');
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [parseDiagram, { loading, error }] = useLazyQuery(PARSE_DIAGRAM, {
    onCompleted: (data) => {
      console.log('Parsed diagram data:', data);
      const { entities, connections } = data.parseDiagram;
      
      const newNodes: Node[] = entities.map((entity: any, index: number) => ({
        id: entity.id,
        data: { label: entity.label },
        position: { x: (index % 4) * 250, y: Math.floor(index / 4) * 150 },
        style: {
          background: '#e3f2fd',
          color: '#1565c0',
          border: '2px solid #90caf9',
          borderRadius: '8px',
          padding: '12px 20px',
          fontSize: '14px',
          fontWeight: 500,
        },
      }));

      const newEdges: Edge[] = connections.map((conn: any) => ({
        id: conn.id,
        source: conn.source,
        target: conn.target,
        label: conn.label,
        type: 'smoothstep',
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#90caf9',
        },
        style: {
          stroke: '#90caf9',
          strokeWidth: 2,
        },
        labelStyle: {
          fill: '#5e35b1',
          fontWeight: 500,
        },
      }));

      setNodes(newNodes);
      setEdges(newEdges);
    },
    onError: (err) => {
      console.error('GraphQL error:', err);
    },
  });

  const handleParse = useCallback(() => {
    console.log('Parsing diagram...');
    if (mermaidInput.trim()) {
      console.log('Input:', mermaidInput);
      parseDiagram({ variables: { input: mermaidInput } });
    } else {
      console.warn('No input provided');
    }
  }, [mermaidInput, parseDiagram]);

  const handleExport = useCallback(async (format: 'png' | 'jpg' | 'pdf') => {
    const element = document.querySelector('.react-flow') as HTMLElement;
    if (!element) return;

    switch (format) {
      case 'png':
        await exportToPNG(element);
        break;
      case 'jpg':
        await exportToJPG(element);
        break;
      case 'pdf':
        await exportToPDF(element);
        break;
    }
  }, []);

  return (
    <div className="mermaid-viewer">
      <header className="header">
        <h1>Mermaid Diagram Viewer</h1>
      </header>

      <div className="content">
        <div className="input-panel">
          <h2>Mermaid Input</h2>
          <textarea
            className="mermaid-input"
            value={mermaidInput}
            onChange={(e) => setMermaidInput(e.target.value)}
            placeholder="Enter your mermaid diagram here..."
          />
          <button 
            className="parse-button" 
            onClick={handleParse}
            disabled={loading}
          >
            {loading ? 'Parsing...' : 'Parse Diagram'}
          </button>
          
          {error && (
            <div className="error-message">
              Error: {error.message}
            </div>
          )}
          
          <div className="export-buttons">
            <button onClick={() => handleExport('png')}>Export PNG</button>
            <button onClick={() => handleExport('jpg')}>Export JPG</button>
            <button onClick={() => handleExport('pdf')}>Export PDF</button>
          </div>
        </div>

        <div className="diagram-panel">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            fitView
          >
            <Controls />
            <MiniMap 
              nodeColor="#e3f2fd"
              maskColor="rgba(0, 0, 0, 0.1)"
            />
            <Background color="#f5f5f5" gap={16} />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
};

export default MermaidViewer;
