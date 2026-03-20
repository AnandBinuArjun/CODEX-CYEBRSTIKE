# API Security Testing Skill
---
name: api-security-testing
description: Specialized auditing for REST, GraphQL, and gRPC endpoints.
---

## Methodology
1. **Schema Discovery**: Extract API endpoints using `arjun` or `graphql-scanner`.
2. **Logic Check**: Test for BOLA/BFLA (Broken Object/Function Level Authorization).
3. **Mass Assignment**: Identify hidden fields that can be updated via POST/PUT.
4. **Injection**: Fuzz parameters for standard and API-specific injection flaws.

## Tools
- `arjun`
- `graphql-scanner`
- `api-fuzzer`
- `api-schema-analyzer`
