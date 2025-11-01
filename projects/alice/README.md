# Alice Access Control Service

Mock service for Access List Control (Alice) functionality.

## Quick Start

```bash
npm install
npm start
```

## Available Endpoints

### 1. Check Access
```bash
POST /api/alice/access/check

# Request:
{
  "resourceId": "DOC-123",
  "userId": "user123"
}

# Response:
{
  "allowed": true,
  "permissions": ["READ", "WRITE"],
  "conditions": {
    "ipRestriction": ["10.0.0.0/24"],
    "timeWindow": "8:00-17:00"
  }
}
```

### 2. Grant Access
```bash
POST /api/alice/access/grant

# Request:
{
  "resourceId": "DOC-123",
  "userId": "user456",
  "permissions": ["READ"],
  "validUntil": "2025-12-31T23:59:59Z"
}

# Response:
{
  "accessId": "ACC-789",
  "status": "active",
  "validFrom": "2025-11-01T00:00:00Z",
  "validUntil": "2025-12-31T23:59:59Z"
}
```

### 3. List Access
```bash
GET /api/alice/access/list

# Response includes:
- Resource details
- Access entries
- User/group permissions
- Grant timestamps
```

### 4. Revoke Access
```bash
DELETE /api/alice/access/revoke

# Request:
{
  "accessId": "ACC-789",
  "reason": "Project completion"
}

# Response:
{
  "accessId": "ACC-789",
  "revokedAt": "2025-11-01T15:30:00Z",
  "status": "revoked"
}
```

## Test Examples

```bash
# Check access
curl -X POST http://localhost:3006/api/alice/access/check \
  -H "Content-Type: application/json" \
  -d '{"resourceId": "DOC-123", "userId": "user123"}'

# Grant access
curl -X POST http://localhost:3006/api/alice/access/grant \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": "DOC-123",
    "userId": "user456",
    "permissions": ["READ"]
  }'

# List access
curl http://localhost:3006/api/alice/access/list

# Revoke access
curl -X DELETE http://localhost:3006/api/alice/access/revoke \
  -H "Content-Type: application/json" \
  -d '{"accessId": "ACC-789"}'
```

## Port Information
The Alice service runs on port 3006