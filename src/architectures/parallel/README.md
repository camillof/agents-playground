# Parallel/Concurrent Architecture

## Overview

The Parallel architecture executes multiple agents simultaneously (fan-out), then combines their results (fan-in). This enables faster completion by leveraging concurrency for independent subtasks.

## Architecture Diagram

```mermaid
graph TB
    A[User Input] --> B{Fan-out}
    B -->|Task 1| C[Agent A<br/>Introduction]
    B -->|Task 2| D[Agent B<br/>Main Content]
    B -->|Task 3| E[Agent C<br/>Conclusion]
    C --> F{Fan-in}
    D --> F
    E --> F
    F --> G[Aggregator]
    G --> H[Final Output]

    style C fill:#e1f5ff
    style D fill:#e1f5ff
    style E fill:#e1f5ff
    style G fill:#ffe1ff
```

## How It Works

### 1. Parallel Execution (Fan-Out)
- **Agent A**: Creates introduction section
- **Agent B**: Creates main content section
- **Agent C**: Creates conclusion section
- All three agents execute **simultaneously**

### 2. Aggregation (Fan-In)
- **Aggregator**: Waits for all agents to complete
- Combines all results into cohesive output
- Ensures smooth transitions between sections

## Key Characteristics

### Advantages
- ✅ **Faster execution**: Tasks complete in parallel
- ✅ **Resource efficiency**: Maximizes concurrent processing
- ✅ **Independent tasks**: Each agent works without dependencies
- ✅ **Scalable**: Easy to add more parallel agents
- ✅ **Throughput**: Higher overall system throughput

### Disadvantages
- ❌ **Requires independence**: Tasks must not depend on each other
- ❌ **Coordination complexity**: Need to aggregate results
- ❌ **Inconsistency risk**: Parallel results may have style differences
- ❌ **Resource intensive**: Higher concurrent resource usage
- ❌ **Not always faster**: Overhead can negate benefits for small tasks

## Real-World Use Cases

1. **Document Generation**: Write intro, body, conclusion separately
2. **Data Processing**: Process multiple datasets simultaneously
3. **Web Scraping**: Scrape multiple pages concurrently
4. **Image Processing**: Apply different filters in parallel
5. **Testing**: Run test suites concurrently
6. **Search**: Query multiple data sources at once
7. **Translation**: Translate different sections simultaneously

## Code Walkthrough

### State Definition
```typescript
const ParallelStateAnnotation = Annotation.Root({
  input: Annotation<string>,
  parallelResults: Annotation<Record<string, string>>({
    reducer: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),
  aggregatedOutput: Annotation<string>(),
});
```

The state tracks:
- `input`: Original user request
- `parallelResults`: Dictionary collecting outputs from each agent
- `aggregatedOutput`: Final combined result

### Parallel Execution
```typescript
// Fan-out: Multiple edges from start
.addEdge('__start__', 'agentA')
.addEdge('__start__', 'agentB')
.addEdge('__start__', 'agentC')

// Fan-in: All agents feed into aggregator
.addEdge('agentA', 'aggregator')
.addEdge('agentB', 'aggregator')
.addEdge('agentC', 'aggregator')
```

Multiple `.addEdge()` calls from `__start__` create parallelization.

### State Reducer
```typescript
parallelResults: Annotation<Record<string, string>>({
  reducer: (current, update) => ({ ...current, ...update }),
  default: () => ({}),
})
```

The reducer merges results as agents complete, ensuring thread-safe state updates.

## Running the Example

```bash
npm run parallel
```

You'll see all three agents spawn simultaneously, then the aggregator combines results.

## Learning Points

1. **Concurrency Pattern**: Understand fan-out/fan-in architecture
2. **State Merging**: Learn how reducers combine parallel results
3. **Multiple Edges**: See how multiple edges from one node create parallelization
4. **Wait Patterns**: Aggregator waits for all inputs before proceeding
5. **Performance Trade-offs**: Observe when parallelization helps vs. hurts

## When to Use This Pattern

Choose Parallel architecture when:
- Tasks are **independent** (no dependencies between them)
- **Speed** is important
- You have **sufficient resources** for concurrent execution
- Tasks have similar **completion times** (avoid long-tail stragglers)
- Aggregation logic is straightforward

## Comparison with Other Architectures

| Aspect | Parallel | Sequential | Router | Hierarchical |
|--------|----------|-----------|--------|--------------|
| **Speed** | Fastest | Slowest | Fast | Medium |
| **Dependencies** | None | Full | None | Partial |
| **Resource Usage** | Highest | Lowest | Medium | High |
| **Complexity** | Medium | Low | Medium | High |
| **Best For** | Independent tasks | Dependent steps | Routing | Coordination |

## Performance Considerations

### When Parallel Helps
- Long-running independent tasks
- I/O-bound operations (API calls, file reads)
- Multiple data sources
- Embarrassingly parallel problems

### When Parallel Doesn't Help
- Tasks with dependencies
- Very short tasks (overhead dominates)
- Resource-constrained environments
- Sequential bottlenecks (e.g., database writes)

## Advanced Patterns

### Dynamic Parallelization
```typescript
// Number of parallel agents determined at runtime
const numAgents = calculateOptimalParallelism();
for (let i = 0; i < numAgents; i++) {
  workflow.addNode(`agent${i}`, createAgent(i));
  workflow.addEdge('__start__', `agent${i}`);
  workflow.addEdge(`agent${i}`, 'aggregator');
}
```

### Partial Aggregation
```typescript
// Aggregate results as they arrive instead of waiting for all
.addNode('streaming_aggregator', streamingAggregator)
```

### Error Handling
```typescript
// Continue with partial results if some agents fail
const safeResults = Object.values(state.parallelResults).filter(Boolean);
```

## Next Steps

After understanding Parallel architecture:
1. Try the **Reflection** architecture for iterative improvement
2. Explore **Hierarchical** for coordinated parallel work
3. Combine patterns (e.g., Sequential + Parallel stages)
4. Experiment with different numbers of parallel agents
