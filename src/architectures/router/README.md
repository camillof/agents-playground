# Router Architecture

## Overview

The Router architecture classifies incoming tasks and routes them to specialized agents based on the task type. This enables efficient handling of diverse requests by directing each to the most appropriate specialist.

## Architecture Diagram

```mermaid
graph TB
    A[User Input] --> B[Router Agent]
    B -->|Math Task| C[Math Specialist]
    B -->|Text Task| D[Text Specialist]
    B -->|Code Task| E[Code Specialist]
    C --> F[Output]
    D --> F
    E --> F

    style B fill:#fff9e1
    style C fill:#e1f5ff
    style D fill:#e1ffe1
    style E fill:#ffe1f5
```

## How It Works

### 1. Router Agent
- **Role**: Classifies the task type
- **Input**: User request
- **Output**: Classification decision (math/text/code)
- **Purpose**: Intelligently routes to the appropriate specialist

### 2. Math Specialist
- **Role**: Handles mathematical and calculation tasks
- **Tools**: Calculator tool for computations
- **Output**: Step-by-step mathematical solutions
- **Use Cases**: Equations, calculations, numerical analysis

### 3. Text Specialist
- **Role**: Handles writing and content generation
- **Tools**: Search tool for research
- **Output**: Well-structured written content
- **Use Cases**: Blog posts, articles, documentation, summaries

### 4. Code Specialist
- **Role**: Handles programming and technical tasks
- **Tools**: None (focuses on code generation)
- **Output**: Clean code with documentation
- **Use Cases**: Code examples, implementations, technical solutions

## Key Characteristics

### Advantages
- ✅ **Specialized Handling**: Each specialist excels at its domain
- ✅ **Efficient**: Routes directly to the right agent
- ✅ **Scalable**: Easy to add new specialists
- ✅ **Flexible**: Can handle diverse task types
- ✅ **Tool Optimization**: Specialists use domain-specific tools

### Disadvantages
- ❌ **Classification Dependency**: Relies on accurate routing
- ❌ **Misrouting Risk**: Wrong classification leads to suboptimal results
- ❌ **Single Path**: Each request only uses one specialist
- ❌ **No Collaboration**: Specialists don't work together

## Real-World Use Cases

1. **Customer Support**: Route to billing, technical, or account specialists
2. **Content Platform**: Direct to writers, editors, or fact-checkers
3. **Development IDE**: Route to code completion, docs, or debugging agents
4. **Healthcare**: Triage to appropriate medical specialists
5. **E-commerce**: Route to product, shipping, or returns specialists

## Code Walkthrough

### State Definition
```typescript
const RouterStateAnnotation = Annotation.Root({
  input: Annotation<string>,
  routerDecision: Annotation<string>(),
  routerReasoning: Annotation<string>(),
  specialistOutput: Annotation<string>(),
});
```

The state tracks:
- `input`: Original user request
- `routerDecision`: Which specialist to route to (math/text/code)
- `routerReasoning`: Why this classification was chosen
- `specialistOutput`: Final output from the specialist

### Conditional Routing
```typescript
.addConditionalEdges(
  'router',
  routeToSpecialist,  // Function that returns 'math', 'text', or 'code'
  {
    math: 'math',
    text: 'text',
    code: 'code',
  }
)
```

The routing function examines `state.routerDecision` and returns the specialist name.

## Running the Example

```bash
npm run router
```

Try different types of requests to see routing in action:
- Math: "Calculate the compound interest on $1000 at 5% for 3 years"
- Text: "Write a blog post about climate change"
- Code: "Implement a binary search tree in TypeScript"

## Learning Points

1. **Conditional Edges**: Understand how `.addConditionalEdges()` enables dynamic routing
2. **Classification**: See how LLMs can classify and categorize inputs
3. **Specialization**: Learn the benefits of task-specific agents
4. **Tool Binding**: Observe how different agents use different tools
5. **State Routing**: Track how state determines execution path

## When to Use This Pattern

Choose Router architecture when:
- You handle diverse types of requests
- Different tasks require different expertise or tools
- You want to optimize by using specialized agents
- Classification is reliable and accurate
- Tasks don't require collaboration between specialists

## Comparison with Other Architectures

| Aspect | Router | Sequential | Parallel | Hierarchical |
|--------|--------|-----------|----------|--------------|
| **Path Selection** | Dynamic | Fixed | Fixed | Dynamic |
| **Specialists** | Yes | No | No | Yes |
| **Execution** | Single path | Linear | Concurrent | Coordinated |
| **Complexity** | Medium | Low | Medium | High |

## Advanced Patterns

### Multi-Level Routing
```
Input → Router 1 → Router 2 → Specialist
        (Type)    (Difficulty)
```

### Fallback Routing
```
Router → Specialist → (if fails) → General Agent
```

### Confidence-Based Routing
```
Router → Check Confidence → High: Specialist, Low: Human Review
```

## Next Steps

After understanding Router architecture:
1. Try the **Parallel** architecture for concurrent execution
2. Explore **Hierarchical** for manager-worker coordination
3. Study **Reflection** for iterative improvement
4. Combine patterns (e.g., Router + Sequential for multi-step specialized handling)
