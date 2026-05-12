#!/bin/bash

# MCP Server Connection Test Script
# Testet die Verbindungen zu Hyperliquid und Alpaca MCP-Servern

set -e

echo "🧪 Testing MCP Server Connections..."
echo "======================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
HYPERLIQUID_URL="${HYPERLIQUID_MCP_URL:-http://localhost:3001}"
ALPACA_URL="${ALPACA_MCP_URL:-http://localhost:3002}"
TIMEOUT=5

# Test function
test_endpoint() {
    local name=$1
    local url=$2
    local endpoint=$3
    
    echo -e "\n${YELLOW}Testing $name...${NC}"
    
    if curl -s --max-time $TIMEOUT "$url$endpoint" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ $name is reachable${NC}"
        return 0
    else
        echo -e "${RED}✗ $name is NOT reachable${NC}"
        return 1
    fi
}

# Test Hyperliquid MCP Server
echo -e "\n${YELLOW}=== Hyperliquid MCP Server ===${NC}"
if test_endpoint "Hyperliquid MCP" "$HYPERLIQUID_URL" "/health"; then
    echo "  URL: $HYPERLIQUID_URL"
    echo "  Status: ONLINE ✓"
else
    echo "  URL: $HYPERLIQUID_URL"
    echo "  Status: OFFLINE ✗"
    echo "  Make sure Docker container is running: docker-compose ps"
fi

# Test Alpaca MCP Server
echo -e "\n${YELLOW}=== Alpaca MCP Server ===${NC}"
if test_endpoint "Alpaca MCP" "$ALPACA_URL" "/health"; then
    echo "  URL: $ALPACA_URL"
    echo "  Status: ONLINE ✓"
else
    echo "  URL: $ALPACA_URL"
    echo "  Status: OFFLINE ✗"
    echo "  Make sure Docker container is running: docker-compose ps"
fi

# Test Docker containers
echo -e "\n${YELLOW}=== Docker Containers ===${NC}"
if command -v docker-compose &> /dev/null; then
    echo "Docker Compose Status:"
    docker-compose ps
else
    echo -e "${RED}Docker Compose not found${NC}"
fi

echo -e "\n${YELLOW}======================================"
echo "Test Complete!${NC}"
