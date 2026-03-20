# Cloud Security Audit Skill
---
name: cloud-security-audit
description: Auditing AWS/Azure/GCP infrastructure and identities.
---

## Methodology
1. **Misconfiguration Scan**: Use `prowler` or `scout-suite` to find quick wins.
2. **Identity Review**: Audit IAM roles for over-privilege or dangling identities.
3. **Storage Audit**: Verify S3 bucket policies and RDS encryption.
4. **Credential Harvesting**: Perform metadata service attacks (IMDSv1/v2).

## Tools
- `prowler`
- `scout-suite`
- `pacu`
- `cloudmapper`
- `terrascan`
- `checkov`
