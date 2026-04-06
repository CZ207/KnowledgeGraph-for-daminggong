import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function run() {
  const prompt = `Create a highly detailed, comprehensive knowledge graph about "西安大明宫" (Xi'an Daming Palace).
  Include at least 60 nodes covering:
  - Main architectural structures (含元殿, 麟德殿, 丹凤门, etc.)
  - Historical figures associated with it (唐太宗, 唐高宗, 武则天, etc.)
  - Historical events (安史之乱, etc.)
  - Cultural artifacts and relics
  - Geographical layout and gates
  
  Nodes must have: "id" (string), "label" (string), "group" (number).
  Links must have: "source" (string), "target" (string), "label" (string).
  Make sure the root node has id "root" and label "大明宫".
  Ensure every link's source and target exists in the nodes array.
  Return ONLY valid JSON in a markdown block.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });

    const text = response.text;
    if (!text) throw new Error("No text returned");
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    const jsonString = jsonMatch ? jsonMatch[1] : text;
    
    // Validate JSON
    const parsed = JSON.parse(jsonString);
    
    // Sanitize links
    const nodeIds = new Set(parsed.nodes.map((n: any) => n.id));
    parsed.links = parsed.links.filter((l: any) => nodeIds.has(l.source) && nodeIds.has(l.target));
    
    fs.writeFileSync('src/data.json', JSON.stringify(parsed, null, 2));
    console.log('Data generated successfully. Nodes:', parsed.nodes.length, 'Links:', parsed.links.length);
  } catch (e) {
    console.error(e);
  }
}
run();
