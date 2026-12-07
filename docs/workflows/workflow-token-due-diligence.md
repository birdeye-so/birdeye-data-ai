# Token due diligence

**Purpose:** a quick checklist before spending CU on a deeper investigation. [General rules](README.md).

```bash
birdeye-cli case token-due-diligence --address "$TOKEN" --estimate-cu --short
birdeye-cli case token-due-diligence --address "$TOKEN" --max-cu 50 --short
```

Core fetches overview and security, **40 CU**. `--depth full` adds markets, one pair overview and the holder profile: **100 CU**. Core only checks the available identity, market and security data; it does not assume pools/cohorts were checked.

Each observation must keep its value, source and timestamp. Exclusion thresholds are enabled through the shared policy options; there is no default “safe” threshold. A missing field is not a pass. The engine stops a subject when there is a violation or a field required by the policy is missing, and records the skipped steps in `missing`.

If you need the holder list or a timeline, switch to token research/risk warning or call a wrapper. Both recipes use the same catalog, units and policy; there is no separate scoring scale. The result does not confirm that a token can be bought or sold.
