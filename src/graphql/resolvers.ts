export const resolvers = {
  Query: {
    parseDiagram: (_: unknown, { input }: { input: string }) => {
      const entities: Array<{ id: string; label: string; type: string }> = [];
      const connections: Array<{ id: string; source: string; target: string; label?: string }> = [];

      const lines = input.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('%%'));

      const isSequenceDiagram = lines.some(line => line.match(/^sequenceDiagram/i));

      if (isSequenceDiagram) {
        for (const line of lines) {
          if (line.match(/^sequenceDiagram/i)) continue;
          if (line.match(/^(note|alt|else|end|opt|loop|par|and|critical|break)/i)) continue;

          const participantMatch = line.match(/participant\s+(\w+)(?:\s+as\s+(.+))?/i);
          if (participantMatch) {
            const id = participantMatch[1];
            const label = participantMatch[2] || id;
            if (!entities.find(e => e.id === id)) {
              entities.push({ id, label, type: 'participant' });
            }
            continue;
          }

          const arrowMatch = line.match(/(\w+)(--?>?>|--?>>)(\w+):(.+)/);
          if (arrowMatch) {
            const sourceId = arrowMatch[1];
            const targetId = arrowMatch[3];
            const label = arrowMatch[4].trim();

            if (!entities.find(e => e.id === sourceId)) {
              entities.push({ id: sourceId, label: sourceId, type: 'participant' });
            }
            if (!entities.find(e => e.id === targetId)) {
              entities.push({ id: targetId, label: targetId, type: 'participant' });
            }

            connections.push({
              id: `${sourceId}-${targetId}-${connections.length}`,
              source: sourceId,
              target: targetId,
              label,
            });
          }
        }
      } else {
        for (const line of lines) {
          if (line.match(/^(graph|flowchart)/i)) continue;

          const connectionMatch = line.match(/(\w+)(\[.*?\])?[\s]*(-->|---|\-\.\->|\-\-\>)[\s]*(\|.*?\|)?[\s]*(\w+)(\[.*?\])?/);
          if (connectionMatch) {
            const sourceId = connectionMatch[1];
            const sourceLabel = connectionMatch[2]?.replace(/[\[\]]/g, '') || sourceId;
            const targetId = connectionMatch[5];
            const targetLabel = connectionMatch[6]?.replace(/[\[\]]/g, '') || targetId;
            const edgeLabel = connectionMatch[4]?.replace(/\|/g, '').trim();

            if (!entities.find(e => e.id === sourceId)) {
              entities.push({ id: sourceId, label: sourceLabel, type: 'node' });
            }
            if (!entities.find(e => e.id === targetId)) {
              entities.push({ id: targetId, label: targetLabel, type: 'node' });
            }

            connections.push({
              id: `${sourceId}-${targetId}`,
              source: sourceId,
              target: targetId,
              label: edgeLabel,
            });
          } else {
            const nodeMatch = line.match(/(\w+)\[(.*?)\]/);
            if (nodeMatch) {
              const nodeId = nodeMatch[1];
              const nodeLabel = nodeMatch[2];
              if (!entities.find(e => e.id === nodeId)) {
                entities.push({ id: nodeId, label: nodeLabel, type: 'node' });
              }
            }
          }
        }
      }

      return { entities, connections };
    },
  },
};
