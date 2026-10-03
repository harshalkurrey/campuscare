# Campus Care — REST API Conventions & Error Standards

---

## 1. Base URL & Versioning
All REST endpoints adhere to URL versioning:
```http
/api/v1/{resource}
```

---

## 2. Standard Response Envelope
All successful responses return a consistent JSON envelope:
```json
{
  "success": true,
  "timestamp": "2026-10-04T00:50:00Z",
  "requestId": "req-1728000000-a9b1c2",
  "message": "Operation successful",
  "data": { ... }
}
```

---

## 3. Standard Error Envelope
All error responses return a standardized JSON structure with HTTP status codes:
```json
{
  "success": false,
  "timestamp": "2026-10-04T00:50:00Z",
  "requestId": "req-1728000000-a9b1c2",
  "errorCode": "VALIDATION_ERROR",
  "message": "One or more input fields failed validation",
  "errors": [
    {
      "field": "title",
      "rejectedValue": "",
      "reason": "Title must not be blank"
    }
  ]
}
```

### Common Error Codes
* `VALIDATION_ERROR`: Input payload failed Bean Validation (HTTP 400).
* `INVALID_REQUEST`: Business invariant failed (HTTP 400).
* `UNAUTHORIZED`: Missing, expired, or invalid JWT token (HTTP 401).
* `FORBIDDEN`: User role lacks required permission (HTTP 403).
* `RESOURCE_NOT_FOUND`: Target entity ID does not exist (HTTP 404).
* `INTERNAL_SERVER_ERROR`: Unhandled runtime exception (HTTP 500).

---

## 4. Health Probe Endpoint
* **URI**: `GET /api/v1/health`
* **Access**: Public
* **Purpose**: Probes Spring Boot runtime, MySQL database connectivity, and Redis cache state.
