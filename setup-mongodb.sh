#!/bin/bash

# MongoDB Setup Script for NestJS MongoDB Project
# This script helps you set up MongoDB for local development

echo "🔍 Checking MongoDB installation..."

# Check if MongoDB is installed via Homebrew
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB is installed"
    
    # Check if MongoDB is running
    if pgrep -x "mongod" > /dev/null; then
        echo "✅ MongoDB is already running"
        echo "🎉 You're all set! Your NestJS app should be able to connect."
    else
        echo "⚠️  MongoDB is installed but not running"
        echo ""
        echo "To start MongoDB, run one of these commands:"
        echo "  brew services start mongodb-community  (starts as a service)"
        echo "  mongod --config /opt/homebrew/etc/mongod.conf  (one-time start)"
        echo ""
        read -p "Would you like to start MongoDB now? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "🚀 Starting MongoDB..."
            brew services start mongodb-community || mongod --config /opt/homebrew/etc/mongod.conf &
            echo "⏳ Waiting for MongoDB to start..."
            sleep 3
            echo "✅ MongoDB should now be running!"
        fi
    fi
else
    echo "❌ MongoDB is not installed"
    echo ""
    echo "To install MongoDB, run these commands:"
    echo "  brew tap mongodb/brew"
    echo "  brew install mongodb-community"
    echo "  brew services start mongodb-community"
    echo ""
    echo "Alternatively, you can use Docker:"
    echo "  docker run -d -p 27017:27017 --name mongodb mongo:latest"
    echo ""
    echo "Or use MongoDB Atlas (cloud):"
    echo "  1. Sign up at https://www.mongodb.com/cloud/atlas"
    echo "  2. Create a free cluster"
    echo "  3. Get your connection string"
    echo "  4. Create a .env file with: MONGODB_URI=your_connection_string"
fi

echo ""
echo "📝 Current MongoDB connection string: mongodb://127.0.0.1/nestjs_tutorial"
echo "💡 You can override this by setting MONGODB_URI environment variable"
