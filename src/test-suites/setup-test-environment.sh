#!/bin/bash

# API Integration Test Environment Setup Script
# This script helps set up the test environment for API integration testing

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-leadmgmt}
DB_USER=${DB_USER:-postgres}
API_GATEWAY=${API_GATEWAY:-https://f1ebc1fef674.ngrok-free.app}
AUTH_SERVICE=${AUTH_SERVICE:-http://localhost:8081}
TENANT_SERVICE=${TENANT_SERVICE:-http://localhost:8082}
PLATFORM_SERVICE=${PLATFORM_SERVICE:-http://localhost:8083}

echo -e "${BLUE}🧪 Lead Management MVP - API Integration Test Setup${NC}"
echo -e "${BLUE}==========================================================${NC}"
echo ""

# Function to check if a service is running
check_service() {
    local url=$1
    local name=$2
    
    echo -n "  Checking $name... "
    
    if curl -s --connect-timeout 5 "$url/actuator/health" >/dev/null 2>&1 || \
       curl -s --connect-timeout 5 "$url/health" >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Online${NC}"
        return 0
    else
        echo -e "${RED}❌ Offline${NC}"
        return 1
    fi
}

# Function to check database connectivity
check_database() {
    echo -n "  Checking PostgreSQL database... "
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1;" >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Connected${NC}"
        return 0
    else
        echo -e "${RED}❌ Cannot connect${NC}"
        echo -e "${YELLOW}    Please ensure PostgreSQL is running and credentials are correct${NC}"
        return 1
    fi
}

# Function to set up test data
setup_test_data() {
    echo -e "\n${YELLOW}📊 Setting up test data...${NC}"
    
    local script_path="$(dirname "$0")/test-data-setup.sql"
    
    if [[ ! -f "$script_path" ]]; then
        echo -e "${RED}❌ SQL setup script not found: $script_path${NC}"
        return 1
    fi
    
    echo "  Executing SQL setup script..."
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$script_path"; then
        echo -e "${GREEN}✅ Test data setup completed${NC}"
        return 0
    else
        echo -e "${RED}❌ Test data setup failed${NC}"
        return 1
    fi
}

# Function to verify test data
verify_test_data() {
    echo -e "\n${YELLOW}🔍 Verifying test data...${NC}"
    
    # Check platform admin user
    echo -n "  Platform admin user... "
    local platform_count=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM public.users WHERE user_type = 'PLATFORM_ADMIN';" 2>/dev/null | tr -d ' ')
    
    if [[ "$platform_count" -eq 1 ]]; then
        echo -e "${GREEN}✅ Found${NC}"
    else
        echo -e "${RED}❌ Missing${NC}"
    fi
    
    # Check tenant configurations
    echo -n "  Tenant configurations... "
    local tenant_count=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM public.tenants;" 2>/dev/null | tr -d ' ')
    
    if [[ "$tenant_count" -eq 3 ]]; then
        echo -e "${GREEN}✅ Found 3 tenants${NC}"
    else
        echo -e "${RED}❌ Expected 3, found $tenant_count${NC}"
    fi
    
    # Check tenant users and leads
    for tenant in demo education realestate; do
        echo -n "  $tenant tenant data... "
        local user_count=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM tenant_$tenant.users;" 2>/dev/null | tr -d ' ')
        local lead_count=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM tenant_$tenant.leads;" 2>/dev/null | tr -d ' ')
        
        if [[ "$user_count" -eq 2 && "$lead_count" -eq 5 ]]; then
            echo -e "${GREEN}✅ Users: $user_count, Leads: $lead_count${NC}"
        else
            echo -e "${RED}❌ Users: $user_count, Leads: $lead_count${NC}"
        fi
    done
}

# Function to display test credentials
show_test_credentials() {
    echo -e "\n${BLUE}🔑 Test User Credentials:${NC}"
    echo -e "  Platform Admin:"
    echo -e "    Email: platform@admin.com"
    echo -e "    Password: admin123"
    echo ""
    echo -e "  Demo Tenant:"
    echo -e "    User: user@demo.com / password123"
    echo -e "    Admin: admin@demo.com / password123"
    echo -e "    Tenant Key: demo"
    echo ""
    echo -e "  Education Tenant:"
    echo -e "    User: user@education.com / password123"
    echo -e "    Admin: admin@education.com / password123"
    echo -e "    Tenant Key: education"
    echo ""
    echo -e "  Real Estate Tenant:"
    echo -e "    User: user@realestate.com / password123"
    echo -e "    Admin: admin@realestate.com / password123"
    echo -e "    Tenant Key: realestate"
}

# Function to display usage instructions
show_usage_instructions() {
    echo -e "\n${BLUE}🚀 Running Integration Tests:${NC}"
    echo ""
    echo -e "${GREEN}Option 1: Browser Console${NC}"
    echo -e "  1. Open http://localhost:3001 in your browser"
    echo -e "  2. Open Developer Tools (F12) -> Console"
    echo -e "  3. Run: ${YELLOW}runApiIntegrationTests()${NC}"
    echo ""
    echo -e "${GREEN}Option 2: HTML Test Runner${NC}"
    echo -e "  1. Open: src/test-suites/test-runner.html"
    echo -e "  2. Click 'Run All Tests' or individual test buttons"
    echo ""
    echo -e "${GREEN}Individual Test Suites:${NC}"
    echo -e "  runHealthCheckTests()     - Service health checks"
    echo -e "  runAuthenticationTests()  - Login and token tests"
    echo -e "  runLeadApiTests()         - CRUD operations"
    echo -e "  runMultiTenantTests()     - Tenant isolation"
    echo -e "  runBulkOperationTests()   - Bulk operations"
    echo -e "  runErrorHandlingTests()   - Error scenarios"
    echo -e "  runPerformanceTests()     - Performance validation"
}

# Main execution
main() {
    local skip_services=false
    local skip_database=false
    local skip_setup=false
    local help=false
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-services)
                skip_services=true
                shift
                ;;
            --skip-database)
                skip_database=true
                shift
                ;;
            --skip-setup)
                skip_setup=true
                shift
                ;;
            --help|-h)
                help=true
                shift
                ;;
            *)
                echo -e "${RED}Unknown option: $1${NC}"
                help=true
                shift
                ;;
        esac
    done
    
    if [[ "$help" == true ]]; then
        echo "Usage: $0 [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  --skip-services    Skip backend service health checks"
        echo "  --skip-database    Skip database connectivity check"
        echo "  --skip-setup       Skip test data setup (only verify)"
        echo "  --help, -h         Show this help message"
        echo ""
        echo "Environment Variables:"
        echo "  DB_HOST            Database host (default: localhost)"
        echo "  DB_PORT            Database port (default: 5432)"
        echo "  DB_NAME            Database name (default: leadmgmt)"
        echo "  DB_USER            Database user (default: postgres)"
        echo "  API_GATEWAY        API Gateway URL (default: https://f1ebc1fef674.ngrok-free.app)"
        echo "  AUTH_SERVICE       Auth Service URL (default: http://localhost:8081)"
        echo "  TENANT_SERVICE     Tenant Service URL (default: http://localhost:8082)"
        echo "  PLATFORM_SERVICE   Platform Service URL (default: http://localhost:8083)"
        exit 0
    fi
    
    echo -e "${YELLOW}Configuration:${NC}"
    echo -e "  Database: $DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"
    echo -e "  API Gateway: $API_GATEWAY"
    echo -e "  Auth Service: $AUTH_SERVICE"
    echo -e "  Tenant Service: $TENANT_SERVICE"
    echo -e "  Platform Service: $PLATFORM_SERVICE"
    echo ""
    
    local overall_success=true
    
    # Check backend services
    if [[ "$skip_services" != true ]]; then
        echo -e "${YELLOW}🔍 Checking backend services...${NC}"
        
        check_service "$API_GATEWAY" "API Gateway" || overall_success=false
        check_service "$AUTH_SERVICE" "Authentication Service" || overall_success=false
        check_service "$TENANT_SERVICE" "Tenant Management Service" || overall_success=false
        check_service "$PLATFORM_SERVICE" "Platform Admin Service" || overall_success=false
    fi
    
    # Check database
    if [[ "$skip_database" != true ]]; then
        echo -e "\n${YELLOW}🗄️  Checking database connectivity...${NC}"
        check_database || overall_success=false
    fi
    
    # Setup test data
    if [[ "$skip_setup" != true && "$overall_success" == true ]]; then
        setup_test_data || overall_success=false
    fi
    
    # Verify test data
    if [[ "$overall_success" == true ]]; then
        verify_test_data
    fi
    
    # Show credentials and instructions
    show_test_credentials
    show_usage_instructions
    
    echo ""
    if [[ "$overall_success" == true ]]; then
        echo -e "${GREEN}🎉 Test environment setup completed successfully!${NC}"
        echo -e "${GREEN}You can now run the API integration tests.${NC}"
        exit 0
    else
        echo -e "${RED}❌ Test environment setup encountered issues.${NC}"
        echo -e "${YELLOW}Please resolve the issues above before running tests.${NC}"
        exit 1
    fi
}

# Check if script is being run directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi