#!/usr/bin/env python3
"""Helper to verify graph-coverage / data-flow answers for the question bank."""
from itertools import product

def succ_map(nodes, edges):
    s = {n: set() for n in nodes}
    for (u, v) in edges:
        s[u].add(v)
    return {k: sorted(v) for k, v in s.items()}

def simple_paths(nodes, edges):
    """All simple paths (first==last allowed), as tuples."""
    succ = succ_map(nodes, edges)
    out = set()
    def dfs(path):
        out.add(tuple(path))
        last = path[-1]
        for w in succ[last]:
            if w == path[0] and len(path) > 1:
                out.add(tuple(path + [w]))   # close the loop
            elif w not in path:
                dfs(path + [w])
    for n in sorted(nodes):
        dfs([n])
    return sorted(out, key=lambda p: (len(p), p))

def is_subpath(q, p):
    n = len(q)
    return any(tuple(p[i:i+n]) == tuple(q) for i in range(len(p) - n + 1))

def primes(nodes, edges):
    sp = simple_paths(nodes, edges)
    out = []
    for q in sp:
        if not any(len(p) > len(q) and is_subpath(q, p) for p in sp):
            out.append(q)
    return sorted(out, key=lambda p: (len(p), p))

def epc_trs(nodes, edges):
    succ = succ_map(nodes, edges)
    out = []
    for (u, v) in edges:
        for w in succ[v]:
            out.append((u, v, w))
    return out

def test_paths(nodes, edges, N0, Nf):
    return [p for p in simple_paths(nodes, edges) if p[0] in N0 and p[-1] in Nf]

def cov(trs, tests):
    hit = [q for q in trs if any(is_subpath(q, t) for t in tests)]
    return len(hit), len(trs), [q for q in trs if q not in hit]

def report(name, nodes, edges, N0=None, Nf=None, tests=None):
    print("=" * 70)
    print(name)
    succ = succ_map(nodes, edges)
    print("  succ:", {k: v for k, v in succ.items()})
    sp = simple_paths(nodes, edges)
    pr = primes(nodes, edges)
    print(f"  |simple paths| = {len(sp)}")
    print(f"  NC TR = {len(nodes)}  EC TR = {len(edges)}  EPC TR = {len(epc_trs(nodes, edges))}")
    print(f"  prime paths ({len(pr)}):")
    for p in pr:
        print("     ", list(p))
    if N0 and Nf:
        tp = test_paths(nodes, edges, N0, Nf)
        print(f"  test paths ({len(tp)}): {[list(p) for p in tp]}")
    if tests:
        tps = [tuple(t) for t in tests]
        for label, trs in (("NC", [(n,) for n in nodes]), ("EC", [(e[0], e[1]) for e in edges]),
                           ("EPC", epc_trs(nodes, edges)), ("PPC", pr)):
            k, n, miss = cov(trs, tps)
            print(f"  coverage {label}: {k}/{n} = {k/n:.4f}   missing={[list(x) for x in miss]}")

if __name__ == "__main__":
    # G_P : cov-009 prime-path identification (single)
    report("G_P", {0,1,2,3}, [(0,1),(1,2),(2,1),(1,3)], {0}, {3},
           tests=[[0,1,2,1,3],[0,1,3]])

    # G_Q : cov-010 EPC count (numeric) + cov-015 EPC/PPC coverage (single) + cov-017
    report("G_Q", {1,2,3,4,5,6},
           [(1,2),(1,3),(2,4),(3,4),(2,5),(4,6),(5,6),(6,5)], {1}, {6},
           tests=[[1,2,4,6],[1,3,4,6],[1,2,5,6]])

    # G_R : cov-011 test-path validity + cov-012 prime-path count (numeric) + cov-014
    report("G_R", {0,1,2,3,4},
           [(0,1),(0,2),(1,2),(2,3),(3,1),(3,4)], {0}, {4},
           tests=[[0,1,2,3,4],[0,2,3,1,2,3,4]])

    # G_D : cov-019 AUC TR count + cov-023 def-clear
    report("G_D", {1,2,3,4,5,6,7},
           [(1,2),(1,3),(2,4),(3,4),(4,5),(4,6),(5,7),(6,7)], {1}, {7})

    # G_E : cov-020 ADUP TR count
    report("G_E", {0,1,2,3,4,5,6},
           [(0,1),(0,2),(1,3),(2,3),(3,4),(4,5),(3,5),(5,6)], {0}, {6})
