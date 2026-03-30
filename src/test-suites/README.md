# API Integration Test Suite

This directory contains comprehensive integration tests for the Lead Management MVP to verify the complete frontend-backend integration, including authentication, multi-tenant isolation, and API operations.

## 📁 Files Overview

### Core Test Files
- **`api-integration-tests.ts`** - Main comprehensive test suite with all test scenarios
- **`test-data-setup.sql`** - SQL script to create test users and sample data
- **`test-runner.html`** - Browser-based test runner with UI interface
- **`README.md`** - This documentation file

## 🚀 Quick Start

### 1. Prerequisites

Before running the tests, ensure:

1. **Backend Services Running:**
   - API Gateway: `https://f1ebc1fef674.ngrok-free.app`
   - Authentication Service: `http://localhost:8081`
   - Tenant Management Service: `http://localhost:8082`
   - Platform Admin Service: `http://localhost:8083`

2. **Database Setup:**
   - PostgreSQL 15+ running
   - Execute the SQL script: `test-data-setup.sql`

3. **Frontend Application:**
   - Development server running: `npm run dev`
   - Application accessible at `http://localhost:3001`

### 2. Setting Up Test Data

Run the SQL script to create test users and sample data:

```bash
# Connect to your PostgreSQL database
psql -U your_username -d your_database_name -f src/test-suites/test-data-setup.sql
```

This creates:
- 1 Platform admin user
- 3 Tenant configurations (demo, education, realestate)
- 6 Tenant users (2 per tenant)
- 15 Sample leads (5 per tenant)
- Performance indexes

### 3. Running Tests

#### Option 1: Browser Console (Recommended)
1. Open your application in the browser (`http://localhost:3001`)
2. Open Developer Tools (F12)
3. Go to Console tab
4. Run any of these commands:

```javascript
// Run all comprehensive tests
runApiIntegrationTests()

// Run individual test suites
runHealthCheckTests()        // Service health checks
runAuthenticationTests()     // Login, token refresh, logout
runLeadApiTests()           // CRUD operations on leads
runMultiTenantTests()       // Tenant isolation verification
runBulkOperationTests()     // Bulk operations (delete, update, assign)
runErrorHandlingTests()     // Error scenarios and recovery
runPerformanceTests()       // Performance and load testing
```

#### Option 2: HTML Test Runner
1. Open `src/test-suites/test-runner.html` in your browser
2. Configure API endpoints if needed
3. Click test buttons to run individual suites or all tests
4. Monitor results in the output console

## 📊 Test Coverage

### 🏥 Health Check Tests
- API Gateway connectivity
- Authentication service health
- Database connectivity verification
- Service availability status

### 🔐 Authentication Tests
- Tenant user login (all 3 tenants)
- Platform admin login
- JWT token validation and decoding
- Token refresh mechanism
- User logout functionality

### 📋 Lead API Tests
- **CRUD Operations:**
  - Create new leads
  - Get leads with pagination
  - Get individual leads by ID
  - Update lead information
  - Delete leads
  
- **Search & Filter:**
  - Text search across lead fields
  - Filter by status, source, assigned user
  - Date range filtering
  - Score range filtering
  - Combined filter scenarios
  
- **Sorting:**
  - Sort by creation date
  - Sort by name, email, status
  - Ascending/descending order

### 🏢 Multi-Tenant Isolation Tests
- Create leads in different tenants
- Verify tenant data isolation
- Cross-tenant access prevention
- Tenant-specific data retrieval

### 📦 Bulk Operations Tests
- Bulk status updates
- Bulk lead assignment
- Bulk field updates
- Bulk deletion with verification
- Error handling for failed operations

### 🚨 Error Handling Tests
- Invalid login credentials
- Invalid tenant keys
- Unauthorized API access
- Invalid lead data validation
- Lead not found scenarios
- Network connectivity issues

### ⚡ Performance Tests
- Response time validation
- Concurrent request handling
- Large result set pagination
- Performance threshold verification

## 🔧 Test Configuration

### Test Users (Created by SQL script)

#### Platform Admin
- **Email:** `platform@admin.com`
- **Password:** `admin123`
- **Access:** All tenants and platform functions

#### Demo Tenant
- **User:** `user@demo.com` / `password123`
- **Admin:** `admin@demo.com` / `password123`
- **Tenant Key:** `demo`

#### Education Tenant
- **User:** `user@education.com` / `password123`
- **Admin:** `admin@education.com` / `password123`
- **Tenant Key:** `education`

#### Real Estate Tenant
- **User:** `user@realestate.com` / `password123`
- **Admin:** `admin@realestate.com` / `password123`
- **Tenant Key:** `realestate`

### API Endpoints
Default configuration points to local development:

```typescript
const TEST_CONFIG = {
  API_ENDPOINTS: {
    base: 'https://f1ebc1fef674.ngrok-free.app',      // API Gateway
    auth: 'http://localhost:8081',      // Authentication Service
    tenantMgmt: 'http://localhost:8082', // Tenant Management
    platformAdmin: 'http://localhost:8083' // Platform Admin
  }
}
```

## 📈 Understanding Test Results

### Success Indicators
- ✅ **Passed Tests:** Green checkmarks indicate successful test completion
- **Response Times:** Listed in milliseconds for performance validation
- **Data Verification:** Confirms expected data structures and values

### Failure Indicators
- ❌ **Failed Tests:** Red X marks with detailed error messages
- **Error Details:** Specific error descriptions and debugging information
- **Rollback Status:** Indicates if cleanup operations succeeded

### Summary Report
Each test run provides:
- **Overall Statistics:** Total tests, pass rate, duration
- **Suite Breakdown:** Individual suite performance
- **Failed Test Details:** Specific failure analysis
- **Environment Info:** API endpoints, browser details, timestamp

## 🛠 Troubleshooting

### Common Issues

#### 1. Authentication Failures
**Problem:** Login tests fail with invalid credentials
**Solution:** 
- Verify test data SQL script was executed
- Check that user passwords are correctly hashed
- Confirm tenant configurations in database

#### 2. API Connection Errors
**Problem:** Tests fail with network/connection errors
**Solution:**
- Verify all backend services are running on correct ports
- Check API Gateway is accessible at `https://f1ebc1fef674.ngrok-free.app`
- Confirm firewall/network settings allow local connections

#### 3. Database Connection Issues
**Problem:** Lead operations fail with database errors
**Solution:**
- Verify PostgreSQL is running
- Check database connection settings in backend services
- Confirm tenant schemas exist and have proper structure

#### 4. Multi-Tenant Isolation Failures
**Problem:** Tests show cross-tenant data access
**Solution:**
- Verify tenant middleware is properly configured
- Check JWT tokens contain correct tenant information
- Confirm database queries include tenant filtering

#### 5. Performance Test Failures
**Problem:** Response times exceed thresholds
**Solution:**
- Check system resources (CPU, memory)
- Verify database indexes are created
- Consider adjusting timeout thresholds for development environment

### Debugging Tips

1. **Enable Debug Logging:**
   ```javascript
   localStorage.setItem('debug', 'true')
   ```

2. **Check Network Tab:**
   - Monitor API requests in browser DevTools
   - Verify request/response formats
   - Check HTTP status codes

3. **Inspect Console Output:**
   - Look for detailed error messages
   - Check authentication token information
   - Monitor test execution flow

4. **Database Verification:**
   ```sql
   -- Check tenant data
   SELECT * FROM tenant_demo.leads;
   SELECT * FROM tenant_education.leads;
   SELECT * FROM tenant_realestate.leads;
   
   -- Check user authentication
   SELECT email, user_type, is_active FROM tenant_demo.users;
   ```

## 🔄 Continuous Integration

### Automated Testing
The test suite can be integrated into CI/CD pipelines:

```javascript
// Example: Run tests programmatically
import { runApiIntegrationTests } from './api-integration-tests'

async function ciTestRunner() {
  try {
    await runApiIntegrationTests()
    process.exit(0) // Success
  } catch (error) {
    console.error('CI Tests Failed:', error)
    process.exit(1) // Failure
  }
}
```

### Test Data Refresh
For consistent test results:
1. Reset test data before each test run
2. Clean up created test leads after completion
3. Verify test user credentials remain valid

## 📝 Contributing

When adding new tests:

1. **Follow Existing Patterns:**
   - Use the `runTest()` helper method
   - Implement proper error handling
   - Include detailed result logging

2. **Test Categories:**
   - Add tests to appropriate test suites
   - Create new suites for major feature areas
   - Maintain test isolation and independence

3. **Documentation:**
   - Update this README for new test coverage
   - Include test configuration requirements
   - Document expected test data setup

## 🎯 Success Metrics

The integration tests validate:

- **100% Authentication Coverage:** All login scenarios work
- **Multi-Tenant Security:** Complete data isolation between tenants
- **API Functionality:** All CRUD operations perform correctly
- **Performance Standards:** Response times meet application requirements
- **Error Resilience:** Proper handling of error conditions
- **Data Integrity:** Consistent data operations across all scenarios

## 📧 Support

If you encounter issues with the integration tests:

1. **Check Prerequisites:** Ensure all services and data are properly set up
2. **Review Error Messages:** Look for specific error details in test output
3. **Verify Environment:** Confirm local development environment configuration
4. **Database State:** Check that test data exists and is accessible

The integration test suite provides comprehensive validation of the frontend-backend integration, ensuring your Lead Management MVP works correctly across all supported scenarios and tenant configurations.