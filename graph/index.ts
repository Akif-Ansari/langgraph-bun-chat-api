import {
  MemorySaver,
  MessagesAnnotation,
  StateGraph,
} from "@langchain/langgraph";
import { ChatGroq } from "@langchain/groq";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";

const checkpointer = new MemorySaver();

const tavilyTool = new TavilySearch({
  maxResults: 5,
  topic: "general",
  searchDepth: "advanced",
});

const tools: any = [tavilyTool];
const toolNode = new ToolNode(tools);

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0.7,
  maxRetries: 2,
}).bindTools(tools);

const callNode = async (state: any) => {
  const response = await llm.invoke(state.messages);
  return { messages: [response] };
};

const shouldContinue = (state: any) => {
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage.tool_calls?.length > 0) return "tools";
  return "__end__";
};

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callNode)
  .addNode("tools", toolNode)
  .addEdge("__start__", "agent")
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldContinue);

export const app = workflow.compile({ checkpointer });
