# Project-Specific Mock Services

Each project has its own independent mock configuration and can be run separately.

## Available Projects

1. **Mail Service** (Port 3001)
   ```bash
   cd mail
   npm install
   npm start
   ```
   Features:
   - Regular email handling
   - Priority message handling
   - Different response times

3. **PKI Service** (Port 3002)
   ```bash
   cd pki
   npm install
   npm start
   ```
   Test endpoints:
   - POST /api/pki/certificate/generate
   - GET /api/pki/certificate/verify

4. **Key Export Service** (Port 3003)
   ```bash
   cd key-export
   npm install
   npm start
   ```
   Test endpoints:
   - POST /api/keys/export (requires Bearer token)
   - GET /api/keys/status

## How to Use

Each project is completely independent and can be run separately. To use any service:

1. Navigate to the project folder
2. Install dependencies: `npm install`
3. Start the service: `npm start`
4. For development with auto-reload: `npm run start:watch`

## Adding New Responses

1. Open the project's `config.json`
2. Add new stubs under the "stubs" array
3. Follow this template:
```json
{
  "predicates": [
    {
      "equals": {
        "method": "GET",
        "path": "/your/new/endpoint"
      }
    }
  ],
  "responses": [
    {
      "is": {
        "statusCode": 200,
        "headers": {
          "Content-Type": "application/json"
        },
        "body": {
          "your": "response"
        }
      }
    }
  ]
}
```

## Port Reference

- Mail: 3001
- PKI: 3002
- Key Export: 3003

Each service uses port 2525 for Mountebank's control API.