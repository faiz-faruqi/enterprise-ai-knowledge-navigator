# Designing for Graceful Degradation

**Tags:** resilience, fault-tolerance, architecture-pattern

## Why This Matters

Every service eventually calls something that stops answering on time. The
question isn't whether an upstream will misbehave, but whether the caller
keeps functioning acceptably while that happens, instead of falling over
alongside it.

## Core Techniques

### Circuit Breakers

Wrap risky calls so repeated failures trip the breaker open, short-circuiting
further attempts for a cooldown window. Callers get an immediate rejection
instead of waiting out a doomed request, and the struggling component gets
breathing room to recover.

### Fallback Responses

When a call can't complete, return the best available substitute: a cached
copy of the last good answer, a simplified default, or a partial result with
a clear "degraded" flag — rather than surfacing a blank error page.

### Bulkheads

Isolate resource pools (threads, connections, queues) per dependency so a
single misbehaving integration can't starve capacity from everything else
running in the same process.

### Load Shedding

Under sustained pressure, deliberately reject the least important traffic
first (background jobs, non-critical widgets) to protect the requests that
matter most.

## Putting It Together

A checkout page that can't reach the recommendation engine should still let
someone buy something — it just quietly hides the "customers also bought"
carousel. A dashboard that can't reach an analytics backend should show
stale-but-labeled numbers rather than a spinner that never resolves.

## Anti-Patterns to Avoid

- Retrying aggressively with no backoff, which amplifies the very overload
  you're trying to survive.
- Uniform timeouts everywhere, which either time out too late to matter or
  too early for slower-but-fine operations.
- Treating "the dependency is unavailable" as an unhandled exception path
  instead of a first-class outcome your design accounts for.
