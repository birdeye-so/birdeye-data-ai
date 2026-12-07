# Errors and what to do

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| `birdeye-cli: command not found` | CLI not installed or npm's global bin not on `PATH` | Follow [preflight](preflight.md) step 1; check `npm prefix -g`/bin is on `PATH` |
| `401` / missing key | No key, or an empty/old `BIRDEYE_API_KEY` hides the saved key | `birdeye-cli doctor --short`; `unset BIRDEYE_API_KEY` or ask the user to fix it |
| `403` | The user's plan does not include an endpoint this skill calls | Tell the user which plan unlocks it (Lowest plan in SKILL.md); do not retry |
| `429` | Rate limit; wallet endpoints allow 5 requests/s and 75/min on every plan | Wait and retry with backoff; run skills one at a time |
| `CU_BUDGET_EXCEEDED` | Estimate is above `--max-cu` | Show the estimate; narrow inputs (`--limit`, `--scan-limit`) or ask before raising the cap |
| `INVALID_INPUT` | Missing or malformed input (address, window, wallet list) | Read the message; run `birdeye-cli case <skill> --help` |
| Monthly CU used up | Account allowance reached | `birdeye-cli usage credits` (1 CU) shows usage and remaining CU for the cycle; ask the user to top up or upgrade at https://data.birdeye.so; see [cost and credits](https://github.com/birdeye-so/birdeye-data-ai/blob/main/docs/cost-and-credits.md) |
| `success: true` but empty data | Address not indexed on that chain, or too new | Confirm the chain and address; report "no data", not "safe" |
| Partial result | Some sources failed or were skipped | Report which checks are missing; never treat a missing check as passed |
