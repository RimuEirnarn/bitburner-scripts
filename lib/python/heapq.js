// ─────────────────────────────────────────────
// heapq (min-heap)
// ─────────────────────────────────────────────

export function _siftup(heap, i) {
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (heap[parent] > heap[i]) { [heap[parent], heap[i]] = [heap[i], heap[parent]]; i = parent; }
    else break;
  }
}
export function _siftdown(heap, i) {
  const n = heap.length;
  // @ignore-infinite
  while (true) {
    let min = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && heap[l] < heap[min]) min = l;
    if (r < n && heap[r] < heap[min]) min = r;
    if (min === i) break;
    [heap[i], heap[min]] = [heap[min], heap[i]]; i = min;
  }
}
export function heappush(heap, item) { heap.push(item); heapq._siftup(heap, heap.length - 1); }
export function heappop(heap) { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; heapq._siftdown(heap, 0); } return top; }
export function heapify(arr) { for (let i = (arr.length >> 1) - 1; i >= 0; i--) heapq._siftdown(arr, i); return arr; }
export function nlargest(n, iterable) { return [...iterable].sort((a, b) => b - a).slice(0, n); }
export function nsmallest(n, iterable) { return [...iterable].sort((a, b) => a - b).slice(0, n); }
export function heapreplace(heap, item) { const top = heap[0]; heap[0] = item; heapq._siftdown(heap, 0); return top; }
export function heappushpop(heap, item) { if (heap.length && heap[0] < item) { const top = heap[0]; heap[0] = item; heapq._siftdown(heap, 0); return top; } return item; }