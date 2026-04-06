import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GraphNode {
  id: string;
  label: string;
  group: number;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export async function generateKnowledgeGraph(topic: string): Promise<GraphData> {
  const prompt = `
Create an extremely detailed, comprehensive, and highly complex knowledge graph about "${topic}".
Include historical figures, architectural components, historical events, geographical locations, cultural artifacts, and their intricate relationships.
The graph MUST have at least 80-100 nodes and a very dense network of interconnected links.
Use Chinese for all labels.

Return ONLY a valid JSON object in a markdown code block (\`\`\`json ... \`\`\`) with two arrays:
1. "nodes": objects with "id" (string), "label" (string), and "group" (number, representing category like 1 for people, 2 for buildings, 3 for events, 4 for artifacts, 5 for locations, etc.).
2. "links": objects with "source" (string, matching node id), "target" (string, matching node id), and "label" (string, describing the relationship).
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Failed to generate graph data");
  }

  const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
  const jsonString = jsonMatch ? jsonMatch[1] : text;

  try {
    const parsed = JSON.parse(jsonString) as GraphData;
    
    // Sanitize links: remove any links where source or target node doesn't exist
    const nodeIds = new Set(parsed.nodes.map(n => n.id));
    parsed.links = parsed.links.filter(l => nodeIds.has(l.source) && nodeIds.has(l.target));
    
    return parsed;
  } catch (e) {
    console.error("Failed to parse JSON:", jsonString);
    throw new Error("Failed to parse graph data from AI response");
  }
}
