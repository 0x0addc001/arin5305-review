#!/usr/bin/env python3
"""Verify data-flow (du-path) counts and coverage numbers used in questions_coverage.json."""
from qa_graph import simple_paths, primes, succ_map, is_subpath, epc_trs

def du_paths(nodes, edges, defs, uses, v):
    """All simple def-clear paths from a def node of v to a use node of v."""
    out = []
    for p in simple_paths(nodes, edges):
        if p[0] not in defs or p[-1] not in uses:
            continue
        if any(n in defs for n in p[1:-1]):             # v redefined in the middle
            continue
        out.append(p)
    return out

def df_report(name, nodes, edges, defs, uses, v):
    print("=" * 70)
    print(f"{name}  variable {v}  def={sorted(defs)} use={sorted(uses)}")
    total = 0
    for d in sorted(defs):
        for u in sorted(uses):
            dp = [p for p in du_paths(nodes, edges, defs, uses, v) if p[0] == d and p[-1] == u]
            if dp:
                total += len(dp)
                print(f"  du({d},{u},{v}) = {[list(p) for p in dp]}")
    print(f"  #def nodes = {len(defs)}  -> ADC TR = {len(defs)}")
    print(f"  #DU pairs  = {sum(1 for d in defs for u in uses if [p for p in du_paths(nodes,edges,defs,uses,v) if p[0]==d and p[-1]==u])} -> AUC TR")
    print(f"  #du-paths  = {total} -> ADUP TR")
    return total

def cov_report(name, trs, tests, label=""):
    hit = [q for q in trs if any(is_subpath(q, t) for t in tests)]
    print(f"{name} {label}: {len(hit)}/{len(trs)} = {len(hit)/len(trs):.4f}  missing={[list(x) for x in trs if x not in hit]}")

# ---- G_D : cov-019 (AUC) + cov-023 (def-clear) ----
D_nodes, D_edges = {1,2,3,4,5,6,7}, [(1,2),(1,3),(2,4),(3,4),(4,5),(4,6),(5,7),(6,7)]
df_report("G_D", D_nodes, D_edges, {1,3}, {5,6}, "x")
p = (1,3,4,5)
print("  [1,3,4,5] simple?", len(set(p)) == len(p), " contains a redefinition of x at node 3 -> not def-clear")
cov_report("G_D", [(1,2,4,5)], [(1,3,4,5)], "du(1,5,X) toured by [1,3,4,5]?")

# ---- G_E : cov-020 (ADUP) + cov-021 (du-path id) + cov-024 (ADUP coverage) ----
E_nodes = {0,1,2,3,4,5,6}
E_edges = [(0,1),(0,2),(1,3),(2,3),(3,4),(4,5),(3,5),(5,6)]
total = df_report("G_E", E_nodes, E_edges, {0}, {4,5}, "x")
dups = du_paths(E_nodes, E_edges, {0}, {4,5}, "x")
T = [(0,1,3,4,5,6),(0,2,3,4,5,6)]
cov_report("G_E", sorted(set(dups)), T, "ADUP")
# AUC: per (def,use) pair at least one path
pairs = {}
for q in dups:
    pairs.setdefault((q[0], q[-1]), []).append(q)
hitpairs = [k for k, v in pairs.items() if any(any(is_subpath(q, t) for t in T) for q in v)]
print(f"  AUC: {len(hitpairs)}/{len(pairs)} pairs covered by T")
# cov-021 distractors
for cand in [(0,1,3,4,5),(0,1,3,4,5,6),(1,3,5),(0,1,3,4,5,3,5)]:
    simple = len(set(cand)) == len(cand) or cand[0] == cand[-1]
    print(f"  cand {list(cand)}: start_is_def={cand[0]==0} end_is_use={cand[-1] in (4,5)} simple={simple}",
          "du-path" if (cand[0]==0 and cand[-1] in (4,5) and simple) else "NOT du-path")

# ---- G_Q : cov-010 (EPC=9) + cov-015 (NC/EC coverage) + cov-017 ----
Q_nodes, Q_edges = {1,2,3,4,5,6}, [(1,2),(1,3),(2,4),(3,4),(2,5),(4,6),(5,6),(6,5)]
print("=" * 70)
print("G_Q EPC TRs:", epc_trs(Q_nodes, Q_edges), "count =", len(epc_trs(Q_nodes, Q_edges)))
TQ = [(1,2,4,6),(1,3,4,6),(1,2,5,6)]
cov_report("G_Q", [(n,) for n in sorted(Q_nodes)], TQ, "NC")
cov_report("G_Q", [(u,v) for (u,v) in Q_edges], TQ, "EC")
cov_report("G_Q", primes(Q_nodes, Q_edges), TQ, "PPC")
print("G_Q primes:", [list(x) for x in primes(Q_nodes, Q_edges)])

# ---- G_R : cov-012 (prime count=6) + cov-014 ----
R_nodes, R_edges = {0,1,2,3,4}, [(0,1),(0,2),(1,2),(2,3),(3,1),(3,4)]
print("=" * 70)
print("G_R primes:", [list(x) for x in primes(R_nodes, R_edges)], "count =", len(primes(R_nodes, R_edges)))
# ---- G_P : cov-009 ----
P_nodes, P_edges = {0,1,2,3}, [(0,1),(1,2),(2,1),(1,3)]
print("G_P primes:", [list(x) for x in primes(P_nodes, P_edges)])
print("=" * 70)
print("concepts numeric 8/9 =", round(8/9, 3))
print("G_E AUC/ADUP coverage numbers:", f"{4/6:.3f}")
