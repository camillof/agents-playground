import * as fs from 'fs/promises';
import * as path from 'path';

const LOGS = path.join(process.cwd(), 'logs');

/**
 * Ensure the logs directory exists
 */
async function ensureLogsRootDirectory(): Promise<void> {
  try {
    await fs.mkdir(LOGS, { recursive: true });
  } catch (error) {
    console.error('Failed to create logs directory:', error);
    throw error;
  }
}

/**
 * Save a Mermaid graph to a file
 * Accepts a compiled LangGraph and handles async graph retrieval and validation
 * Saves to a fixed filename in the logs folder (overrides existing file)
 */
export async function saveMermaidGraph(
  compiledGraph: { getGraphAsync: () => Promise<{ drawMermaid: () => string }> },
  architectureType: string
): Promise<string> {
  await ensureLogsRootDirectory();

  try {
    // Get the graph asynchronously
    const graph = await compiledGraph.getGraphAsync();

    // Get Mermaid string - drawMermaid() returns the string representation
    const mermaidContent = graph.drawMermaid();

    if (!mermaidContent || typeof mermaidContent !== 'string') {
      console.warn('⚠️  drawMermaid() did not return a valid string');
      throw new Error('Invalid Mermaid content: drawMermaid() did not return a valid string');
    }

    // Save to fixed filename in logs folder (overrides existing file)
    const filename = `${architectureType}-graph.mmd`;
    const filepath = path.join(LOGS, filename);

    await fs.writeFile(filepath, mermaidContent, 'utf-8');
    console.log(`📊 Mermaid graph saved to: ${filepath}`);
    return filepath;
  } catch (error) {
    console.error('Failed to save Mermaid graph:', error);
    throw error;
  }
}
