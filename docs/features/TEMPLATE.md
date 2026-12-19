# Feature name

## Who uses it and why
Describe one concrete user journey and its expected result.

## Architecture
Link entry points, components, data stores and external dependencies. Include a Mermaid component diagram for meaningful boundaries.

## Execution flow
Draw the real happy path, decisions, failures and recovery. Example only, replace with verified behavior.

```mermaid
flowchart TD
  A[User submits form] --> B{Input valid?}
  B -->|No| C[Explain errors and retain input]
  C --> A
  B -->|Yes| D[Save record]
  D --> E{Saved?}
  E -->|Yes| F[Show confirmation]
  E -->|No| G[Show retry option]
```

## Data and contracts
Document fields, state transitions, permissions and interfaces without secrets.

## Decisions and limitations
Link decisions. Distinguish intended behavior from observed behavior.

## Verification and troubleshooting
List test commands, manual steps, expected results, failure symptoms and recovery.
