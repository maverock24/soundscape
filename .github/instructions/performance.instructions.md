---
description: 'Performance standards — N+1 prevention, pagination, async patterns, payload optimization, and caching'
applyTo: '**/*.{ts,tsx,js,jsx,py,go,rs}'
---

# Performance Standards

## Core Principle

Performance is a feature, not an afterthought. Every data-fetching path, API endpoint,
and rendering pipeline must be designed with efficiency in mind from the start.

## Database Query Efficiency

### N+1 Prevention

- Every query pattern must be reviewed for N+1 risks.
- Use eager loading / join strategies for known relationships.
- Batch lookups: prefer `WHERE id IN (...)` over looped individual queries.
- Use query logging in development to catch hidden N+1 patterns.

```typescript
// ✗ N+1: one query per item
const orders = await db.select().from(orders);
for (const order of orders) {
  order.items = await db.select().from(items).where(eq(items.orderId, order.id));
}

// ✓ Batched: two queries total
const orders = await db.select().from(orders);
const allItems = await db.select().from(items).where(
  inArray(items.orderId, orders.map(o => o.id))
);
```

### Pagination

- All list endpoints must support pagination — no unbounded result sets.
- Use cursor-based pagination for large or frequently-updated datasets.
- Use offset-based pagination only for small, stable datasets.
- Return total count or `hasNextPage` indicator.
- Default page size must be reasonable (10–50 items, never 1000+).

### Indexing

- Add database indexes for columns used in WHERE, JOIN, and ORDER BY clauses.
- Review query plans for new queries during development.
- Avoid indexing columns with very low cardinality unless used in composite indexes.

## API & Payload Optimization

### Response Shaping

- Return only the fields the client needs — no full-row dumps.
- Use DTOs / response schemas to enforce minimal payloads.
- Avoid deeply nested response structures (flatten where practical).
- Compress responses for payloads > 1KB (gzip/brotli).

### Request Efficiency

- Support bulk operations where repeated single-item calls would occur.
- Use ETags or conditional requests for frequently-polled resources.
- Debounce search/autocomplete inputs on the frontend (300ms minimum).

## Async Patterns

### Preferred

- Use non-blocking I/O for all external calls (HTTP, DB, file system).
- Parallelize independent async operations (`Promise.all`, `asyncio.gather`, goroutines).
- Use streaming for large data transfers instead of buffering entire payloads.
- Offload long-running work to background queues / workers.

### Avoid

- Blocking the event loop / main thread with synchronous I/O.
- Sequential `await` for independent operations that could run in parallel.
- Loading entire datasets into memory when streaming would suffice.

```typescript
// ✗ Sequential — total time = sum of all durations
const users = await fetchUsers();
const orders = await fetchOrders();
const inventory = await fetchInventory();

// ✓ Parallel — total time = longest single duration
const [users, orders, inventory] = await Promise.all([
  fetchUsers(),
  fetchOrders(),
  fetchInventory(),
]);
```

## Frontend Performance

### Rendering

- Minimize re-renders: memoize expensive computations, use stable references.
- Lazy-load routes and heavy components (code splitting).
- Use virtualization for long lists (> 100 items).
- Avoid layout thrashing — batch DOM reads and writes.

### Assets

- Optimize images: use modern formats (WebP/AVIF), serve appropriate sizes.
- Preload critical resources, defer non-critical ones.
- Minimize bundle size: tree-shake, analyze bundles, avoid giant dependencies.

### Data Fetching (Frontend)

- Deduplicate identical in-flight requests.
- Cache responses appropriately (stale-while-revalidate where applicable).
- Prefetch data for likely next navigations.
- Show loading states immediately — never leave the UI frozen.

## Caching Strategy

- Cache at the appropriate layer: CDN → reverse proxy → application → database.
- Set explicit TTLs — never cache without expiration.
- Use cache invalidation tied to data mutations.
- Cache keys must include all parameters that affect the response.
- Document cache strategy for each cacheable resource.

## Review Checklist

- [ ] No N+1 query patterns — all relationships use batched or joined loading.
- [ ] All list endpoints are paginated with reasonable defaults.
- [ ] Independent async operations run in parallel, not sequentially.
- [ ] API responses return only required fields (no full-row dumps).
- [ ] Long-running operations are offloaded to background workers.
- [ ] Frontend uses lazy loading for routes and heavy components.
- [ ] Images are optimized and served in modern formats.
- [ ] Caching strategy is documented with explicit TTLs.
- [ ] No synchronous blocking I/O in request handlers.
