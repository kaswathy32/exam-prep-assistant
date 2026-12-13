import { assistantGraph } from "./assistantGraph.js";

const drawable = await assistantGraph.getGraphAsync();
console.log(drawable.drawMermaid());