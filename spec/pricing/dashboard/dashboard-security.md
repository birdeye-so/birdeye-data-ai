---
title: "Dashboard Security"
description: "Manage API keys, access limits, and IP rules from your Birdeye Data dashboard so usage stays secure and compliant."
sidebarTitle: "Security"
keywords:
  - "API keys"
  - "security settings"
  - "whitelist"
  - "blacklist"
  - "access control"
---

The Security Dashboard in Birdeye Data gives you full control over your API access, helping ensure secure and compliant usage. Here, you can generate and manage your authentication keys, define trusted IP addresses via whitelisting, and restrict unwanted access through blacklisting.

Whether you're a solo developer or part of a security-focused enterprise, this section is essential for protecting your data pipeline and managing usage policies effectively.

![Birdeye Data Security Screen](/images/birdeye-data-security-screen.png "Birdeye Data Security Screen")

## Authentication Key Management

- Purpose: These keys are required to authenticate your API requests.
- Action: Click "Generate key +" to create a new API key.
- We have a small note that shows Total rate limit is set for your account

<Tip>
  Store your key securely, treat it like a password.
</Tip>

## Whitelist Configuration

- Restrict API access to a predefined list of IP addresses.
- Click "Add +" in the WhiteList section to input allowed IPs.
- Ideal for environments with static IPs, internal tools, or corporate firewalls.

## Blacklist Configuration

- Block specific IP addresses from accessing your APIs.
- Click "Add +" in the BlackList section to input banned IPs.
- Use this to respond to suspicious activity or unauthorized attempts.

## Best Practices

- Rotate authentication keys periodically.
- Use whitelisting for production environments.
- Monitor audit logs regularly (available in the Audit Logs section).
- Never expose your API keys in frontend code or public repositories.
