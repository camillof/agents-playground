# Hierarchical (Manager/Worker) Architecture

## Overview

The Hierarchical architecture implements a manager-worker pattern where a manager agent coordinates multiple specialized worker agents. The manager delegates tasks, reviews worker outputs, and synthesizes the final result.

## Architecture Diagram

```mermaid
graph TB
    A[User Task] --> B[Manager<br/>Plan & Coordinate]
    B -->|Delegate| C[Research Worker]
    B -->|Delegate| D[Analysis Worker]
    B -->|Delegate| E[Writing Worker]
    C -->|Report| B
    D -->|Report| B
    E -->|Report| B
    B --> F[Final Synthesis]
    F --> G[Output]

    style B fill:#ffe1e1
    style C fill:#e1f5ff
    style D fill:#e1ffe1
    style E fill:#ffe1f5
```

## How It Works

### 1. Manager Agent (Planning)
- **Role**: Analyzes task and creates delegation plan
- **Input**: User task
- **Output**: Delegation decisions
- **Purpose**: Coordinates overall workflow

### 2. Worker Agents Execute
- **Research Worker**: Gathers information and facts
- **Analysis Worker**: Structures and analyzes data
- **Writing Worker**: Creates polished content

### 3. Manager Agent (Review)
- **Role**: Reviews worker outputs and delegates next steps
- **Input**: Worker results
- **Output**: Next delegation or final synthesis
- **Purpose**: Ensures all aspects are covered

### 4. Final Synthesis
- **Role**: Manager combines all worker outputs
- **Output**: Comprehensive final result

## Key Characteristics

### Advantages
- ✅ **Specialized expertise**: Each worker excels in their domain
- ✅ **Coordinated effort**: Manager ensures coherence
- ✅ **Scalable**: Easy to add new worker types
- ✅ **Flexible**: Manager adapts based on progress
- ✅ **Quality control**: Manager reviews all work
- ✅ **Complex tasks**: Handles multi-faceted problems

### Disadvantages
- ❌ **Overhead**: Manager coordination adds latency
- ❌ **Complexity**: Most complex architecture to implement
- ❌ **Sequential bottleneck**: Workers report back serially
- ❌ **Manager dependency**: Everything relies on manager decisions
- ❌ **Cost**: Multiple agents = more LLM calls

## Real-World Use Cases

1. **Software Development**: PM delegates to developers, testers, docs writers
2. **Content Production**: Editor coordinates writers, researchers, designers
3. **Consulting**: Partner delegates to specialists, reviews, synthesizes
4. **Manufacturing**: Supervisor coordinates assembly line workers
5. **Research**: PI manages researchers on different aspects of study
6. **Event Planning**: Coordinator manages vendors, logistics, communications

## When to Use This Pattern

Choose Hierarchical architecture when:
- Task requires **multiple specialized skills**
- **Coordination** is important
- You need **central oversight**
- Workers should **focus on their specialty**
- Task has **multiple phases or aspects**
- **Quality review** at each step is valuable

## Comparison with Other Architectures

| Aspect | Hierarchical | Sequential | Parallel | Router |
|--------|-------------|-----------|----------|--------|
| **Coordination** | Centralized | None | None | None |
| **Specialization** | High | Low | Low | High |
| **Flexibility** | High | Low | Low | Medium |
| **Complexity** | Highest | Lowest | Medium | Medium |
| **Best For** | Complex tasks | Simple flows | Speed | Routing |

## Running the Example

```bash
npm run hierarchical
```

Watch the manager delegate to workers and synthesize their outputs.

## Next Steps

After understanding all architectures:
1. Compare outputs from the same task across architectures
2. Experiment with combining patterns
3. Build your own custom architecture
4. Apply these patterns to real problems
