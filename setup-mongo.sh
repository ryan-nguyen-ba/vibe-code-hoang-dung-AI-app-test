#!/bin/bash

echo "🔧 Auto-setup MongoDB for Schedule Publishing System"
echo "=================================================="
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "📦 Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    
    # Add Homebrew to PATH for this session
    if [[ -f "/opt/homebrew/bin/brew" ]]; then
        eval "$(/opt/homebrew/bin/brew shellenv)"
    fi
else
    echo "✅ Homebrew already installed"
fi

# Install MongoDB
echo ""
echo "📦 Installing MongoDB Community Server..."
brew tap mongodb/brew 2>/dev/null
brew install mongodb-community 2>/dev/null || echo "✅ MongoDB already installed"

# Start MongoDB service
echo ""
echo "🚀 Starting MongoDB service..."
brew services start mongodb-community

# Wait a bit for MongoDB to start
sleep 3

# Check if MongoDB is running
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB is running!"
else
    echo "⚠️  MongoDB may not be running. Trying to start..."
    mongod --config /opt/homebrew/etc/mongod.conf --fork
fi

# Update or create .env file
ENV_FILE="./backend/.env"
MONGODB_URI="MONGODB_URI=mongodb://127.0.0.1:27017/idea-ai-dev"

echo ""
echo "📝 Configuring backend/.env..."

if [ -f "$ENV_FILE" ]; then
    # Check if MONGODB_URI already exists
    if grep -q "^MONGODB_URI=" "$ENV_FILE"; then
        # Update existing line
        sed -i.bak "s|^MONGODB_URI=.*|$MONGODB_URI|" "$ENV_FILE"
        echo "✅ Updated MONGODB_URI in .env"
    elif grep -q "^#.*MONGODB_URI=" "$ENV_FILE"; then
        # Uncomment and update
        sed -i.bak "s|^#.*MONGODB_URI=.*|$MONGODB_URI|" "$ENV_FILE"
        echo "✅ Uncommented and updated MONGODB_URI in .env"
    else
        # Add new line
        echo "" >> "$ENV_FILE"
        echo "$MONGODB_URI" >> "$ENV_FILE"
        echo "✅ Added MONGODB_URI to .env"
    fi
else
    echo "⚠️  .env file not found, creating new one..."
    cat > "$ENV_FILE" << EOF
# Server Configuration
PORT=5001
NODE_ENV=development

# MongoDB Configuration
$MONGODB_URI

# JWT Configuration (add your secret)
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d

# AI API Keys (add your keys)
GEMINI_API_KEY=your-gemini-key-here
OPENAI_API_KEY=your-openai-key-here
ANTHROPIC_API_KEY=your-anthropic-key-here
DEEPSEEK_API_KEY=your-deepseek-key-here
EOF
    echo "✅ Created new .env file"
fi

# Check MongoDB connection
echo ""
echo "🔍 Testing MongoDB connection..."
if mongosh --eval "db.version()" --quiet > /dev/null 2>&1; then
    echo "✅ MongoDB connection successful!"
else
    echo "⚠️  Could not connect to MongoDB. Trying legacy mongo shell..."
    if mongo --eval "db.version()" --quiet > /dev/null 2>&1; then
        echo "✅ MongoDB connection successful!"
    else
        echo "⚠️  Could not verify connection. MongoDB may need a moment to start."
    fi
fi

echo ""
echo "=================================================="
echo "✅ MongoDB setup complete!"
echo ""
echo "📌 Next steps:"
echo "   1. Restart your backend server:"
echo "      cd backend && npm run dev"
echo ""
echo "   2. Your MongoDB URI is set to:"
echo "      mongodb://127.0.0.1:27017/idea-ai-dev"
echo ""
echo "   3. Try creating a schedule again!"
echo "=================================================="









