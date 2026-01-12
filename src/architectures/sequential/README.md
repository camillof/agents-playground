# Sequential (Chain) Architecture

## Overview

The Sequential architecture is the simplest multi-agent pattern where agents execute one after another in a fixed, linear order. Each agent receives the output of the previous agent as its input, building incrementally toward a final result.

## Architecture Diagram

```mermaid
graph LR
    A[User Input] --> B[Analyzer Agent]
    B --> C[Processor Agent]
    C --> D[Synthesizer Agent]
    D --> E[Final Output]

    style B fill:#e1f5ff
    style C fill:#e1f5ff
    style D fill:#e1f5ff
```

## How It Works

### 1. Analyzer Agent
- **Role**: Analyzes and structures the user's request
- **Input**: Original user request
- **Output**: Structured analysis with objectives and approach
- **Purpose**: Breaks down the problem into understandable components

### 2. Processor Agent
- **Role**: Develops detailed content based on the analysis
- **Input**: Analysis from the Analyzer agent
- **Output**: Detailed processed content
- **Purpose**: Expands on the analysis with specific details

### 3. Synthesizer Agent
- **Role**: Creates the final polished output
- **Input**: All previous agent outputs (Analyzer + Processor)
- **Output**: Comprehensive, well-structured final response
- **Purpose**: Combines all work into a cohesive result

## Key Characteristics

### Advantages
- ✅ **Simple to understand**: Clear, linear flow
- ✅ **Predictable**: Always follows the same path
- ✅ **Composable**: Easy to add or remove agents in the chain
- ✅ **State building**: Each step builds on previous work
- ✅ **Easy to debug**: Clear progression through stages

### Disadvantages
- ❌ **Sequential bottleneck**: Must wait for each agent to complete
- ❌ **Error propagation**: Errors in early agents affect all downstream agents
- ❌ **No parallelization**: Cannot leverage concurrent processing
- ❌ **Fixed path**: Cannot adapt based on intermediate results

## Real-World Use Cases

1. **Content Pipeline**: Research → Draft → Edit → Publish
2. **Data Processing**: Extract → Transform → Load (ETL)
3. **Code Review**: Analyze → Identify Issues → Suggest Fixes
4. **Document Generation**: Outline → Write Sections → Format
5. **Customer Support**: Understand Issue → Research Solution → Respond

## Code Walkthrough

### State Definition
```typescript
const SequentialStateAnnotation = Annotation.Root({
  input: Annotation<string>,
  intermediateResults: Annotation<string[]>({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),
  finalOutput: Annotation<string>(),
});
```

The state tracks:
- `input`: Original user request
- `intermediateResults`: Array accumulating outputs from each agent
- `finalOutput`: Final synthesized result

### Graph Construction
```typescript
const workflow = new StateGraph(SequentialStateAnnotation)
  .addNode('analyzer', analyzerNode)
  .addNode('processor', processorNode)
  .addNode('synthesizer', synthesizerNode)
  .addEdge('__start__', 'analyzer')
  .addEdge('analyzer', 'processor')
  .addEdge('processor', 'synthesizer')
  .addEdge('synthesizer', '__end__');
```

Fixed edges create the linear flow: start → analyzer → processor → synthesizer → end

## Running the Example

```bash
npm run sequential
```

## Learning Points

1. **Linear Flow**: Understand how agents execute in sequence
2. **State Accumulation**: See how state builds up through the chain
3. **Edge Definitions**: Learn how `.addEdge()` creates connections
4. **Reducer Pattern**: Observe how `intermediateResults` accumulates data
5. **Error Handling**: Notice how errors stop the chain

## When to Use This Pattern

Choose Sequential architecture when:
- You have a clear multi-step process
- Each step depends on the previous step's output
- Order matters (analysis before processing, processing before synthesis)
- You want simplicity and predictability
- The latency of sequential execution is acceptable

## Comparison with Other Architectures

| Aspect | Sequential | Parallel | Hierarchical | Router |
|--------|-----------|----------|--------------|--------|
| **Execution** | Serial | Concurrent | Coordinated | Conditional |
| **Speed** | Slowest | Fastest | Medium | Varies |
| **Complexity** | Simplest | Medium | High | Medium |
| **Flexibility** | Low | Low | High | High |

## Next Steps

After understanding Sequential architecture:
1. Try the **Router** architecture to see conditional branching
2. Explore **Parallel** architecture for concurrent execution
3. Study **Reflection** for iterative improvement
4. Learn **Hierarchical** for complex coordination
