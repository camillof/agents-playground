# Reflection/Critique Architecture

## Overview

The Reflection architecture uses iterative improvement through a generate-critique-revise loop. A generator agent creates content, a critic agent reviews it, and the process repeats until the output meets quality standards or reaches maximum iterations.

## Architecture Diagram

```mermaid
graph TB
    A[User Task] --> B[Generator<br/>Create/Revise]
    B --> C[Critic<br/>Review Quality]
    C -->|Needs Improvement| B
    C -->|Acceptable| D[Final Output]

    style B fill:#e1f5ff
    style C fill:#ffe1e1
```

## How It Works

### 1. Generator Agent (Initial)
- **Role**: Creates initial content
- **Input**: Original user task
- **Output**: First draft
- **Purpose**: Produces baseline content to be refined

### 2. Critic Agent
- **Role**: Reviews and critiques content
- **Input**: Current draft
- **Output**: Constructive feedback
- **Purpose**: Identifies improvements and quality issues

### 3. Generator Agent (Revision)
- **Role**: Revises based on critique
- **Input**: Previous draft + critique
- **Output**: Improved version
- **Purpose**: Addresses feedback iteratively

### 4. Loop Control
- Continues until: Quality acceptable OR max iterations reached
- Tracks iteration count
- Prevents infinite loops

## Key Characteristics

### Advantages
- ✅ **Quality improvement**: Iterative refinement enhances output
- ✅ **Self-correction**: System finds and fixes its own issues
- ✅ **Flexible standards**: Can adapt quality thresholds
- ✅ **Transparent process**: See how output evolves
- ✅ **Robust**: Multiple chances to get it right

### Disadvantages
- ❌ **Slower**: Multiple iterations take time
- ❌ **Cost**: More LLM calls = higher cost
- ❌ **Convergence uncertainty**: May not always improve
- ❌ **Loop risk**: Could get stuck in unproductive cycles
- ❌ **Critic quality**: Depends on critic's ability to assess

## Real-World Use Cases

1. **Content Writing**: Draft → Review → Revise (articles, reports)
2. **Code Generation**: Generate → Test → Fix → Retest
3. **Design**: Create → Critique → Refine (UI/UX, graphics)
4. **Problem Solving**: Propose → Evaluate → Improve solutions
5. **Research**: Hypothesis → Experiment → Analyze → Refine
6. **Translation**: Translate → Review → Improve accuracy
7. **Creative Work**: Generate → Critique → Enhance (music, art)

## Code Walkthrough

### State Definition
```typescript
const ReflectionStateAnnotation = Annotation.Root({
  task: Annotation<string>,
  draft: Annotation<string>(),
  critique: Annotation<string>(),
  revision: Annotation<string>(),
  iteration: Annotation<number>({
    reducer: (_, update) => update,
    default: () => 0,
  }),
  maxIterations: Annotation<number>({
    reducer: (_, update) => update,
    default: () => 3,
  }),
  isAcceptable: Annotation<boolean>({
    reducer: (_, update) => update,
    default: () => false,
  }),
});
```

The state tracks:
- `task`: Original request
- `draft`: Current version of content
- `critique`: Latest feedback from critic
- `iteration`: Current iteration number
- `maxIterations`: Maximum loops allowed
- `isAcceptable`: Whether output meets standards

### Cycle Creation
```typescript
.addEdge('__start__', 'generator')
.addEdge('generator', 'critic')
.addConditionalEdges(
  'critic',
  shouldContinue,  // Returns 'generator' or END
  {
    generator: 'generator',  // Loop back
    [END]: END,              // Terminate
  }
)
```

The `.addConditionalEdges()` from critic back to generator creates the loop.

### Termination Logic
```typescript
function shouldContinue(state: ReflectionState): string {
  if (state.iteration >= state.maxIterations) return END;
  if (state.isAcceptable) return END;
  return 'generator';  // Continue iterating
}
```

## Running the Example

```bash
npm run reflection
```

Watch the generate → critique → revise cycle repeat until quality is acceptable.

## Learning Points

1. **Cycles in Graphs**: Understand how to create feedback loops
2. **Conditional Termination**: Learn exit conditions for cycles
3. **Iteration Tracking**: See how state tracks progress through loops
4. **Quality Assessment**: Observe how critics evaluate work
5. **Diminishing Returns**: Notice when iterations stop helping

## When to Use This Pattern

Choose Reflection architecture when:
- **Quality matters** more than speed
- Output benefits from **iterative refinement**
- You can define **clear quality criteria**
- The task has **subjective elements** requiring judgment
- **Self-correction** is valuable
- Budget allows for **multiple LLM calls**

## Comparison with Other Architectures

| Aspect | Reflection | Sequential | Parallel | Router |
|--------|-----------|-----------|----------|--------|
| **Iterations** | Multiple | Single | Single | Single |
| **Self-improvement** | Yes | No | No | No |
| **Speed** | Slow | Medium | Fast | Fast |
| **Quality** | Highest | Medium | Medium | Varies |
| **Cost** | Highest | Low | Medium | Low |

## Iteration Strategies

### Fixed Iterations
```typescript
maxIterations: 3  // Always run exactly 3 iterations
```

### Quality-Based
```typescript
// Stop when critique is positive
isAcceptable: critique.includes('excellent')
```

### Hybrid
```typescript
// Stop when quality is good OR max iterations reached
if (isAcceptable || iteration >= maxIterations) return END;
```

### Progressive
```typescript
// Each iteration focuses on different aspects
iteration 1: Content
iteration 2: Structure
iteration 3: Polish
```

## Advanced Patterns

### Multiple Critics
```
Generator → Critic A (accuracy) → Critic B (style) → Generator
```

### Ensemble Generation
```
Generator A → Critic → Best of A,B → Generator B → Critic
```

### Confidence-Based
```
Generator → Self-assessment → If low confidence → Critic → Revise
```

### Targeted Refinement
```
Generator → Critic → Extract specific issues → Focused revision
```

## Performance Optimization

1. **Cache intermediate results**: Avoid regenerating unchanged parts
2. **Parallel critique**: Multiple critics review simultaneously
3. **Early termination**: Stop if improvement plateaus
4. **Selective revision**: Only revise critiqued sections
5. **Adaptive iterations**: Adjust max based on task complexity

## Comparison: Reflection vs. Human Review

| Aspect | Reflection (AI) | Human Review |
|--------|----------------|--------------|
| **Speed** | Minutes | Hours/Days |
| **Cost** | API calls | Labor cost |
| **Consistency** | High | Variable |
| **Expertise** | Limited to training | Domain-specific |
| **Creativity** | Structured | Unbounded |

## Next Steps

After understanding Reflection architecture:
1. Try the **Hierarchical** architecture for complex coordination
2. Experiment with different max iterations (1, 3, 5, 10)
3. Modify the quality assessment criteria
4. Combine with other patterns (e.g., Router + Reflection)
5. Implement multiple specialized critics
