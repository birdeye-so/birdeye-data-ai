---
title: "2026.09.24 - Token Security Support for Arc"
description: "The Token Security API now supports the Arc network."
keywords:
  - "changelog"
  - "release notes"
  - "token security support for arc"
---

The **Token Security** API now supports tokens on the `arc` network.

## Features

### Arc Token Security Support

* Add `arc` as a supported chain for token security checks
* Return token security data for Arc token addresses through the existing Token Security endpoint
* Keep the existing request and response format unchanged

## API Reference

[Token - Security](../data-api/security/get-defi-token-security)

```text
GET /defi/token_security
```
