# Upstream

`digital-plants/` is Binh Pham's *Digital Plant*, copied unchanged from
https://github.com/pham-tuan-binh/digital-plants at commit
`3b70fa4ceee203339cb93a4f75411f806a8a98ef` (2026-08-20, "Serve from the domain's root, not from a repo-shaped prefix").
It holds the 45 tracked files of that commit, taken with `git archive`, and nothing else.

The upstream repository has no licence. This copy is here so the skill and the wish build
work offline; keep the repository private unless Binh Pham agrees otherwise.

To update it:

```bash
git -C /path/to/digital-plants archive <commit> | tar -x -C .claude/skills/digital-plant/digital-plants
```

Then write the new commit here.
