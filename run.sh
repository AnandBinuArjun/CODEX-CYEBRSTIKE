#!/bin/bash

# Configuration file check
if [ ! -f "config.yaml" ]; then
    echo "Warning: config.yaml not found. Creating a default one..."
    cp config.example.yaml config.yaml 2>/dev/null || (echo "name: CyberStrikeAI" > config.yaml)
fi

# Ensure directories exist
mkdir -p data tools roles skills knowledge_base web/static/img

# Build or run
echo "Starting CyberStrikeAI Server..."
go run cmd/server/main.go
