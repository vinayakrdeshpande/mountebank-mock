# SSO Mock Service

This mock service simulates a Single Sign-On (SSO) provider supporting multiple authentication protocols.

## Features

- OAuth2 token endpoints
- SAML assertions
- User info endpoint
- Logout functionality
- SAML metadata endpoint

## Quick Start

```bash
npm install
npm start
```

For development with auto-reload:
```bash
npm run start:watch
```

## Available Endpoints

### 1. OAuth2 Token Endpoint
```bash
POST /api/sso/oauth2/token

# Request body:
{
  "grant_type": "authorization_code",
  "client_id": "test-client"
}

# Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "refresh-token-123",
  "scope": "openid profile email"
}
```

### 2. SAML Assertion
```bash
POST /api/sso/saml/assertion

# Returns SAML assertion XML with user attributes
```

### 3. User Info
```bash
GET /api/sso/userinfo
Authorization: Bearer <token>

# Response:
{
  "sub": "user123",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "email_verified": true,
  "groups": ["admin", "users"],
  "roles": ["ROLE_USER", "ROLE_ADMIN"]
}
```

### 4. Logout
```bash
POST /api/sso/logout

# Response:
{
  "message": "Successfully logged out",
  "session_terminated": true
}
```

### 5. SAML Metadata
```bash
GET /api/sso/metadata

# Returns SAML metadata XML
```

## Test Examples

### OAuth2 Token Request
```bash
curl -X POST http://localhost:3004/api/sso/oauth2/token \
  -H "Content-Type: application/json" \
  -d '{"grant_type": "authorization_code", "client_id": "test-client"}'
```

### User Info Request
```bash
curl http://localhost:3004/api/sso/userinfo \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Customizing Responses

### Adding New User Roles
Edit the userinfo response in `config.json`:
```json
{
  "roles": ["ROLE_USER", "ROLE_ADMIN", "ROLE_MANAGER"]
}
```

### Changing Token Expiry
Modify the token endpoint response:
```json
{
  "expires_in": 7200  // 2 hours
}
```

### Adding Custom Claims
Extend the userinfo response:
```json
{
  "custom_claim": "value",
  "organization": "example-org"
}
```

## Port Information
The SSO service runs on port 3004