# Runway Text-to-Video Generation

A Node.js sample project for generating videos from text using Runway API with the `veo3.1_fast` model.

## Prerequisites

- Node.js (v18 or higher recommended)
- A Runway API key ([Get one here](https://docs.runwayml.com/))

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Add your Runway API key to the `.env` file:
```
RUNWAY_API_KEY=your_actual_api_key_here
```

## Usage

### Basic Usage

Run with default prompt:
```bash
npm start
```

### Custom Prompt

Provide your own text prompt:
```bash
node index.js "A serene lake at dawn with mist rising, peaceful and calm"
```

## Configuration

You can customize the video generation options in `index.js`:

```javascript
const options = {
  aspectRatio: '16:9',  // Options: '16:9', '9:16', '1:1', '4:3', '3:4'
  duration: 5,          // Duration in seconds
  watermark: true,      // Set to false to remove watermark
  seed: null            // Optional: Set seed for reproducible results
};
```

## How It Works

1. **Create Task**: Sends a POST request to Runway API to create a text-to-video generation task
2. **Poll Status**: Continuously checks the task status until completion
3. **Get Result**: Retrieves the generated video URL when the task succeeds

## API Response

When successful, the script will output:
- Task ID
- Video URL (for downloading/viewing)
- Thumbnail URL (if available)

## Error Handling

The script handles:
- Missing API key
- API errors
- Task failures
- Timeouts (max 10 minutes)

## Notes

- Video generation is asynchronous and may take several minutes
- The script polls every 5 seconds by default
- Make sure you have sufficient API credits in your Runway account

## References

- [Runway API Documentation](https://docs.runwayml.com/)
- [Runway API Reference](https://docs.dev.runwayml.com/)

