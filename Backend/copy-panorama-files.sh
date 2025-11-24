#!/bin/bash
# Bash script to copy panorama files from web app to backend
# Run this from the Backend directory: ./copy-panorama-files.sh

SOURCE_PATH="../shanku_app/yantra-app/public/panorama"
DEST_PATH="public/panorama"

echo "Copying panorama files..."
echo "Source: $SOURCE_PATH"
echo "Destination: $DEST_PATH"

# Check if source exists
if [ ! -d "$SOURCE_PATH" ]; then
    echo "ERROR: Source path not found: $SOURCE_PATH"
    echo "Please ensure the panorama files exist in the web app."
    exit 1
fi

# Create destination directory if it doesn't exist
mkdir -p "$DEST_PATH"

# Copy files recursively
if cp -r "$SOURCE_PATH"/* "$DEST_PATH"/; then
    echo ""
    echo "✅ Successfully copied panorama files!"
    echo ""
    echo "Files are now available at: http://localhost:7000/panorama/index.html"
else
    echo "ERROR: Failed to copy files"
    exit 1
fi

# Verify key files
echo ""
echo "Verifying key files..."
KEY_FILES=(
    "index.html"
    "indexdata/index.xml"
    "indexdata/index_vr.xml"
)

for file in "${KEY_FILES[@]}"; do
    if [ -f "$DEST_PATH/$file" ]; then
        echo "  ✓ $file"
    else
        echo "  ✗ $file (MISSING)"
    fi
done

echo ""
echo "Done! Start your backend server and test at:"
echo "  http://localhost:7000/panorama/index.html"

