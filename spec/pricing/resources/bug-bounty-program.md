---
title: "Bug Bounty Program"
metadata:
  robots: "index"
icon: "bug"
description: "Report security vulnerabilities in Birdeye Data, learn what is in scope, and see how reports are reviewed and rewarded."
keywords:
  - "bug bounty"
  - "security vulnerability"
  - "responsible disclosure"
sidebarTitle: "Bug Bounty Program"
---

Welcome to the Birdeye.so Bug Bounty Program!

At Birdeye.so, we are committed to maintaining the highest standards of security for our users. We invite security researchers to help us identify vulnerabilities in our systems. In return, we offer rewards for valuable contributions that help us improve our security posture.

## Program Scope

### In-Scope:

- Main website: [www.birdeye.so](http://www.birdeye.so)
- API endpoints
- \[Coming soon\] Mobile apps: Birdeye for iOS and Android

### Out-of-Scope:

- Internal corporate network
- Third-party applications and services
- Non-production environments
- Social media accounts

## Vulnerability Classification and Reward Structure

We classify vulnerabilities based on their impact and severity. The following table outlines the criteria for each classification and the corresponding reward range.


<Table align={["left", "left", "left"]}>
  <thead>
    <tr>
      <th>Category</th>
      <th>Conditions</th>
      <th>Reward</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>
        <strong><em>Critical (CVSS 9.0-10.0)</em></strong>
      </td>
      <td>
        <ul>
          <li>Remote Code Execution (RCE)</li>
          <li>SQL Injection leading to unauthorized access to sensitive data</li>
          <li>Authentication bypass leading to account takeover</li>
          <li>Significant data leakage of personal or sensitive information</li>
          <li>Full system compromise</li>
        </ul>
      </td>
      <td>$5,000+</td>
    </tr>
    <tr>
      <td>
        <strong><em>High (CVSS 7.0-8.9)</em></strong>
      </td>
      <td>
        <ul>
          <li>Cross-Site Scripting (XSS) that can lead to session hijacking or sensitive data exposure</li>
          <li>Privilege escalation to administrator level</li>
          <li>Security misconfigurations leading to sensitive data exposure</li>
          <li>Substantial impact on application availability (e.g., persistent DoS)</li>
        </ul>
      </td>
      <td>$1,000+</td>
    </tr>
    <tr>
      <td>
        <strong><em>Medium (CVSS 4.0-6.9)</em></strong>
      </td>
      <td>
        <ul>
          <li>Cross-Site Request Forgery (CSRF) with significant impact</li>
          <li>Information disclosure that exposes non-sensitive data</li>
          <li>Directory traversal attacks</li>
          <li>Partial bypass of security controls</li>
        </ul>
      </td>
      <td>$500+</td>
    </tr>
    <tr>
      <td>
        <strong><em>Low (CVSS 0.1-3.9)</em></strong>
      </td>
      <td>
        <ul>
          <li>Other valid security issues with limited or indirect impact that don’t meet the criteria above</li>
          <li>Reward is evaluated on a case-by-case basis depending on actual exploitability and potential risk</li>
        </ul>
      </td>
      <td>$100-$500</td>
    </tr>
  </tbody>
</Table>

We don’t offer monetary rewards for issues below Low severity (CVSS < 0.1) or findings that lack a demonstrated exploit path. However, we still welcome general feedback. You can share your suggestions through our [Discord community](https://discord.gg/3w4MsmjPJg).

## Rules and Guidelines

- **Eligibility**: Only test the in-scope targets. Respect user privacy and do not access or modify data without permission.
- **Non-Disruption**: Avoid actions that could disrupt our services (e.g., DDoS attacks).
- **Confidentiality**: Do not disclose vulnerabilities publicly until they have been fixed.
- **Legality**: Comply with all applicable laws and do not engage in unethical behavior.

## Submission Process

- **Submit Vulnerabilities**: Send an email to dev(at)birdeye.so to submit the report.
- **Required Information**: Include a detailed description, steps to reproduce, the potential impact, and any relevant proof of concept (PoC) code or screenshots.
- **Acknowledgment**: We will acknowledge receipt of your submission within 24 hours.
- **Communication**: Regular updates will be provided on the status of the report.

## Triage and Validation

Our internal security team will review and validate submitted vulnerabilities. The process includes:

- **Initial Review**: Assessing the report for completeness.
- **Reproduction**: Attempting to reproduce the vulnerability.
- **Impact Assessment**: Determining the severity and potential impact.
- **Reward Determination**: Deciding the appropriate reward based on the classification.

## Continuous Improvement

We will regularly review and update the bug bounty program based on participant feedback and changes in our systems.

---

**Join us in making Birdeye.so safer for everyone!**
