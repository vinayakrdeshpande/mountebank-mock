# OneAPI Service Mock

A unified API service mock for enterprise operations.

## Quick Start

```bash
npm install
npm start
```

## Available Endpoints

### 1. Customer Management
```bash
GET /api/v1/customers

# Response includes:
- Customer details
- Service subscriptions
- Account status
- Subscription tier
```

### 2. Order Processing
```bash
POST /api/v1/orders

# Request:
{
  "customerId": "CUST001",
  "items": [
    {
      "productId": "PROD-456",
      "quantity": 1
    }
  ]
}

# Response:
{
  "orderId": "ORD123",
  "status": "created",
  "total": 999.99
}
```

### 3. Product Catalog
```bash
GET /api/v1/products

# Response includes:
- Product details
- Pricing
- Features
- Categories
```

### 4. Notification Service
```bash
POST /api/v1/notifications

# Request:
{
  "type": "order_confirmation",
  "customerId": "CUST001"
}

# Response:
{
  "notificationId": "NOTIF-789",
  "status": "delivered"
}
```

### 5. Metrics
```bash
GET /api/v1/metrics

# Response includes:
- Order statistics
- Revenue data
- API usage metrics
```

## Test Examples

```bash
# Get customers
curl http://localhost:3007/api/v1/customers

# Create order
curl -X POST http://localhost:3007/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "CUST001",
    "items": [
      {
        "productId": "PROD-456",
        "quantity": 1
      }
    ]
  }'

# Get products
curl http://localhost:3007/api/v1/products

# Send notification
curl -X POST http://localhost:3007/api/v1/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "type": "order_confirmation",
    "customerId": "CUST001"
  }'

# Get metrics
curl http://localhost:3007/api/v1/metrics
```

## Response Customization

### Adding Custom Product
```json
{
  "products": [
    {
      "productId": "CUSTOM-001",
      "name": "Your Product",
      "price": 499.99
    }
  ]
}
```

### Modifying Customer Response
```json
{
  "customers": [
    {
      "customerId": "CUSTOM-ID",
      "services": ["your-service"],
      "customField": "value"
    }
  ]
}
```

## Port Information
The OneAPI service runs on port 3007