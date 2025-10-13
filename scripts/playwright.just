# Playwright test and video recording automation

# Run recording test and generate GIF
record:
    bun x playwright test tests/recording.spec.ts --headed --project=chromium

# Convert latest webm video to GIF
webm-to-gif video_path:
    ffmpeg -i {{video_path}} -vf "fps=10,scale=1024:-1:flags=lanczos" -c:v gif output.gif

# Find and convert latest test video
convert-latest-video:
    #!/bin/bash
    LATEST_VIDEO=$(find tests/test-results/ -name "*.webm" | head -1)
    if [ -n "$LATEST_VIDEO" ]; then
        echo "Converting: $LATEST_VIDEO"
        ffmpeg -i "$LATEST_VIDEO" -vf "fps=10,scale=1024:-1:flags=lanczos,palettegen" -y /tmp/palette.png
        ffmpeg -i "$LATEST_VIDEO" -i /tmp/palette.png -filter_complex "fps=10,scale=1024:-1:flags=lanczos[x];[x][1:v]paletteuse" -y tamalab-latest-recording.gif
        echo "GIF created in project root"
    else
        echo "No video files found"
    fi

# Clean up test results
clean-results:
    rm -rf tests/test-results/
    rm -rf tests/playwright-report/
    rm -f *.gif

# Install Playwright browsers
install-browsers:
    bun x playwright install