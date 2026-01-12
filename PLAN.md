# Multi-Agent Architectures Learning Project - Implementation Plan

## Overview

Create an educational TypeScript project using LangChain/LangGraph to demonstrate 5 different multi-agent architectures:
1. **Sequential (Chain)** - Linear execution, each agent builds on previous output
2. **Hierarchical (Manager/Worker)** - Manager delegates to specialized workers
3. **Parallel/Concurrent** - Multiple agents execute simultaneously
4. **Reflection/Critique** - Iterative improvement through generator-critic loop
5. **Router** - Route tasks to specialized agents based on classification

## Key Design Decisions

- **User Experience**: Interactive CLI menu to select architecture and provide input
- **Learning Focus**: Same task across all architectures to highlight differences
- **Logging**: Verbose console output showing agent spawning, LLM calls, tool usage, reasoning
- **LLM Support**: OpenAI, Anthropic Claude, and local Ollama (configurable via .env)
- **Tools**: Basic calculator and search tools to demonstrate agent tool usage
- **SDK**: LangChain TypeScript with LangGraph for state management

## Project Structure

```
agents-playground/
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript config
├── .env.example                    # Environment template
├── README.md                       # Main documentation
│
├── src/
│   ├── index.ts                   # Interactive CLI entry point
│   │
│   ├── shared/                    # Shared utilities
│   │   ├── config/
│   │   │   ├── environment.ts     # Env validation with Zod
│   │   │   └── llm-factory.ts     # LLM provider factory
│   │   ├── logging/
│   │   │   ├── logger.ts          # Educational console logger
│   │   │   └── tracer.ts          # LangChain callback handler
│   │   ├── tools/
│   │   │   ├── calculator.ts      # Basic math tool
│   │   │   └── search.ts          # Mock search tool
│   │   └── types/
│   │       └── state.ts           # State annotations for all architectures
│   │
│   └── architectures/
│       ├── sequential/
│       │   ├── README.md          # Architecture explanation + diagram
│       │   ├── graph.ts           # LangGraph implementation
│       │   └── nodes.ts           # Agent node functions
│       ├── hierarchical/
│       │   ├── README.md
│       │   ├── graph.ts
│       │   └── nodes.ts
│       ├── parallel/
│       │   ├── README.md
│       │   ├── graph.ts
│       │   └── nodes.ts
│       ├── reflection/
│       │   ├── README.md
│       │   ├── graph.ts
│       │   └── nodes.ts
│       └── router/
│           ├── README.md
│           ├── graph.ts
│           └── nodes.ts
```

## Implementation Phases

### Phase 1: Project Foundation
**Goal**: Setup project structure, dependencies, and shared utilities

**Files to Create**:
- `package.json` - Dependencies: langchain, @langchain/core, @langchain/langgraph, @langchain/openai, @langchain/anthropic, @langchain/community, zod, chalk, boxen, ora, inquirer, dotenv, tsx, typescript
- `tsconfig.json` - TypeScript configuration with ES2022 target
- `.env.example` - Template with LLM_PROVIDER, OPENAI_API_KEY, ANTHROPIC_API_KEY, OLLAMA_BASE_URL
- `README.md` - Main project overview with quickstart and architecture descriptions

**Shared Utilities**:
- `src/shared/config/environment.ts` - Zod schema for env validation
- `src/shared/config/llm-factory.ts` - Factory pattern to create ChatOpenAI, ChatAnthropic, or ChatOllama based on env
- `src/shared/logging/logger.ts` - Educational console logger with:
  - Architecture headers (boxen)
  - Agent spawning indicators
  - LLM call/response tracking
  - Tool call/result display
  - Colored, indented output (chalk)
  - Spinner for async operations (ora)
- `src/shared/logging/tracer.ts` - LangChain BaseCallbackHandler for tracing LLM and tool calls
- `src/shared/tools/calculator.ts` - StructuredTool for basic math operations
- `src/shared/tools/search.ts` - StructuredTool for mock web search
- `src/shared/types/state.ts` - LangGraph Annotation definitions for all architecture states

### Phase 2: Sequential Architecture (Reference Implementation)
**Goal**: Implement simplest architecture as reference for others

**Files**:
- `src/architectures/sequential/README.md` - Explanation with Mermaid diagram showing linear flow
- `src/architectures/sequential/nodes.ts` - Three node functions:
  - `analyzerNode()` - Analyzes input structure
  - `processorNode()` - Processes analyzed data
  - `synthesizerNode()` - Synthesizes final output
- `src/architectures/sequential/graph.ts` - StateGraph with linear edges: start → analyzer → processor → synthesizer → end

**Key Concepts**:
- Fixed execution order with `.addEdge()`
- State accumulation through annotation reducer
- Verbose logging at each node

### Phase 3: Router Architecture
**Goal**: Demonstrate conditional routing based on classification

**Files**:
- `src/architectures/router/README.md` - Explanation with routing decision diagram
- `src/architectures/router/nodes.ts` - Node functions:
  - `routerNode()` - Classifies task type (math/text/code) using LLM
  - `mathSpecialistNode()` - Handles math tasks with calculator tool
  - `textSpecialistNode()` - Handles text tasks
  - `codeSpecialistNode()` - Handles code tasks
- `src/architectures/router/graph.ts` - StateGraph with conditional edges using `.addConditionalEdges()`

**Key Concepts**:
- Dynamic routing with conditional edges
- Specialized agents for different task types
- Tool usage in specialized nodes

### Phase 4: Parallel Architecture
**Goal**: Show concurrent execution and result aggregation

**Files**:
- `src/architectures/parallel/README.md` - Explanation with fan-out/fan-in diagram
- `src/architectures/parallel/nodes.ts` - Node functions:
  - `agentA()`, `agentB()`, `agentC()` - Parallel agents processing independently
  - `aggregatorNode()` - Combines parallel results
- `src/architectures/parallel/graph.ts` - StateGraph with multiple edges from start to parallel nodes

**Key Concepts**:
- Multiple edges from start node create parallelization
- State reducer merges parallel results
- Aggregator waits for all parallel nodes

### Phase 5: Reflection Architecture
**Goal**: Demonstrate iterative improvement through self-critique

**Files**:
- `src/architectures/reflection/README.md` - Explanation with iterative cycle diagram
- `src/architectures/reflection/nodes.ts` - Node functions:
  - `generatorNode()` - Generates or revises content
  - `criticNode()` - Reviews and critiques output
- `src/architectures/reflection/graph.ts` - StateGraph with cycle: generator → critic → (conditional) → generator or end

**Key Concepts**:
- Cycles in graph for iteration
- Conditional logic for termination (max iterations or acceptable quality)
- State tracking iteration count

### Phase 6: Hierarchical Architecture
**Goal**: Most complex - manager coordinates multiple workers

**Files**:
- `src/architectures/hierarchical/README.md` - Explanation with manager-worker hierarchy diagram
- `src/architectures/hierarchical/nodes.ts` - Node functions:
  - `managerNode()` - Analyzes task and delegates to workers
  - `researchWorkerNode()` - Handles research subtasks
  - `analysisWorkerNode()` - Handles analysis subtasks
  - `writingWorkerNode()` - Handles writing subtasks
  - `reviewNode()` - Manager reviews worker outputs
- `src/architectures/hierarchical/graph.ts` - StateGraph with complex routing: manager → workers → manager review

**Key Concepts**:
- Two-level architecture with coordination
- Dynamic worker selection
- Result aggregation by manager

### Phase 7: Interactive CLI
**Goal**: Create user-friendly interface for running architectures

**Files**:
- `src/index.ts` - CLI with inquirer prompts:
  - Architecture selection menu (list)
  - Task input prompt (default: "Write a comprehensive blog post about the benefits of TypeScript")
  - Execute selected architecture with verbose logging
  - Display final result

## Critical Files Reference

### Configuration
- `src/shared/config/llm-factory.ts` - Enables switching between OpenAI/Anthropic/Ollama
- `src/shared/config/environment.ts` - Validates API keys and settings

### Logging
- `src/shared/logging/logger.ts` - Core educational logging system
- `src/shared/logging/tracer.ts` - LangChain integration for automatic tracing

### State Management
- `src/shared/types/state.ts` - Type-safe state definitions using LangGraph Annotations

### Architecture Implementations
- `src/architectures/sequential/graph.ts` - Simplest reference implementation
- `src/architectures/router/graph.ts` - Conditional routing patterns
- `src/architectures/parallel/graph.ts` - Concurrency patterns
- `src/architectures/reflection/graph.ts` - Iterative improvement patterns
- `src/architectures/hierarchical/graph.ts` - Complex coordination patterns

## Console Output Design

Each architecture run should display:

1. **Architecture Header** (boxen, cyan border):
   ```
   ╔════════════════════════════════════════╗
   ║   Sequential Architecture              ║
   ║                                        ║
   ║   Agents execute in linear order,     ║
   ║   each building on previous output    ║
   ╚════════════════════════════════════════╝
   ```

2. **Agent Spawning** (green):
   ```
   ┌─ 🤖 Agent Spawned: Analyzer
   │  Role: Input Analysis
   │  Input: "Write a blog post about TypeScript"
   ```

3. **LLM Calls** (yellow + spinner):
   ```
   🧠 LLM Call (gpt-4-turbo-preview)
      Prompt: Analyze the following task...
   ⠋ Waiting for LLM response...
   ✓ LLM responded
      Response: I'll analyze this writing task...
   ```

4. **Thinking/Reasoning** (magenta):
   ```
   💭 Thinking: Breaking down into introduction, benefits, conclusion...
   ```

5. **Tool Calls** (blue):
   ```
   🔧 Tool Call: calculator
      Args: {"operation": "multiply", "a": 5, "b": 3}
   ✓ Tool Result: 15
   ```

6. **Transitions** (yellow):
   ```
   ⚡ Transition: analyzer → processor
      Reason: Analysis complete, moving to processing
   ```

7. **Agent Completion** (green):
   ```
   └─ ✓ Agent Complete: Analyzer
      Output: {structured analysis...}
   ```

8. **Final Result** (boxen, green border):
   ```
   ╔════════════════════════════════════════╗
   ║   🎉 Final Result                      ║
   ║                                        ║
   ║   {final output...}                    ║
   ╚════════════════════════════════════════╝
   ```

## Example Task

Use the same task across all architectures for comparison:

**Default Task**: "Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases."

This task works well because:
- Sequential: Can be broken into analyze → draft → refine
- Hierarchical: Manager can delegate research, examples, writing
- Parallel: Can generate intro, benefits, conclusion simultaneously
- Reflection: Generator creates draft, critic suggests improvements
- Router: Can route to text specialist for writing

## Verification Plan

### Manual Testing
1. **Installation**: `npm install` completes without errors
2. **Environment**: Copy `.env.example` to `.env`, add API keys
3. **CLI Launch**: `npm start` shows interactive menu
4. **Sequential Run**: Select sequential, verify 3 agents execute in order with verbose logging
5. **Router Run**: Select router, verify task classification and routing to specialist
6. **Parallel Run**: Select parallel, verify concurrent execution indicator
7. **Reflection Run**: Select reflection, verify iteration loop with critique
8. **Hierarchical Run**: Select hierarchical, verify manager delegation and worker coordination
9. **Provider Switching**: Change `LLM_PROVIDER` in `.env` to test OpenAI/Anthropic/Ollama
10. **Output Quality**: Verify console output is educational with clear indicators of:
    - Agent spawning and roles
    - LLM calls and responses
    - Tool usage
    - State transitions
    - Final results

### Success Criteria
- ✅ All 5 architectures execute successfully
- ✅ Verbose logging shows internal operations clearly
- ✅ Same task produces different execution patterns per architecture
- ✅ LLM provider switching works (OpenAI/Anthropic/Ollama)
- ✅ Tool calls (calculator, search) work in appropriate contexts
- ✅ Console output is colorful, structured, and educational
- ✅ Each architecture README has clear explanation and diagram
- ✅ Student can understand how each architecture differs

## Documentation Requirements

### Main README.md
- Project overview and learning objectives
- Quick start instructions
- Architecture summaries with use cases
- Configuration guide (LLM providers)
- Running instructions

### Architecture READMEs
Each `src/architectures/{name}/README.md` should include:
- Architecture overview and description
- Mermaid diagram showing structure
- "How It Works" step-by-step breakdown
- Key characteristics (pros/cons)
- Real-world use cases
- Code walkthrough
- Learning points

## Dependencies

```json
{
  "dependencies": {
    "@langchain/anthropic": "^0.3.8",
    "@langchain/community": "^0.3.17",
    "@langchain/core": "^0.3.27",
    "@langchain/langgraph": "^0.2.20",
    "@langchain/openai": "^0.3.16",
    "boxen": "^8.0.1",
    "chalk": "^5.3.0",
    "dotenv": "^16.4.5",
    "inquirer": "^11.2.0",
    "langchain": "^0.3.7",
    "ora": "^8.1.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/inquirer": "^9.0.7",
    "@types/node": "^22.10.2",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2"
  }
}
```

## Implementation Order

1. **Foundation First**: Setup project, shared utilities, logging
2. **Simple to Complex**: Sequential → Router → Parallel → Reflection → Hierarchical
3. **Test Incrementally**: Verify each architecture works before moving to next
4. **Document Concurrently**: Write READMEs as architectures are implemented
5. **CLI Last**: Add interactive menu after all architectures work

## Notes

- Focus on educational value over production features
- Console output should teach what's happening internally
- Same task across architectures highlights architectural differences
- Keep examples simple but realistic
- Each architecture demonstrates unique patterns that can be applied to real projects
