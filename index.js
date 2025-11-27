import { RunwayML } from '@runwayml/sdk';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const RUNWAY_API_KEY = process.env.RUNWAY_API_KEY;

if (!RUNWAY_API_KEY) {
  console.error('Error: RUNWAY_API_KEY is not set in .env file');
  process.exit(1);
}

// Initialize Runway SDK client
// Note: SDK expects RUNWAYML_API_SECRET, but we'll pass apiKey explicitly
const client = new RunwayML({ apiKey: RUNWAY_API_KEY });

/**
 * Generate a video from text using Runway API with veo3.1_fast model
 * @param {string} prompt - The text prompt describing the video
 * @param {Object} options - Additional options for video generation
 * @returns {Promise<string>} - Task ID
 */
async function generateVideo(prompt, options = {}) {
  const {
    aspectRatio = '1280:720',
    duration = 4,
    seed = null,
    watermark = true
  } = options;

  const requestBody = {
    model: 'veo3.1_fast',
    promptText: prompt,
    ratio: aspectRatio,
    duration: duration,
    watermark: watermark
  };

  // Add seed if provided
  if (seed !== null) {
    requestBody.seed = seed;
  }

  try {
    console.log('🚀 Starting video generation...');
    console.log(`📝 Prompt: "${prompt}"`);
    console.log(`⚙️  Model: veo3.1_fast`);
    console.log(`📐 Aspect Ratio: ${aspectRatio}`);
    console.log(`⏱️  Duration: ${duration}s\n`);

    // Use the client's post method directly since textToVideo resource doesn't exist in SDK
    const task = await client.post('/v1/text_to_video', {
      body: requestBody
    });
    
    console.log('✅ Task created successfully!');
    console.log(`📋 Task ID: ${task.id}\n`);
    
    return task.id;
  } catch (error) {
    console.error('❌ Error creating video task:', error.message);
    throw error;
  }
}

/**
 * Check the status of a video generation task
 * @param {string} taskId - The task ID to check
 * @returns {Promise<Object>} - Task status and result
 */
async function checkTaskStatus(taskId) {
  try {
    const task = await client.tasks.retrieve(taskId);
    return task;
  } catch (error) {
    console.error('❌ Error checking task status:', error.message);
    throw error;
  }
}

/**
 * Poll task status until completion
 * @param {string} taskId - The task ID to poll
 * @param {number} pollInterval - Polling interval in milliseconds (default: 5000)
 * @returns {Promise<Object>} - Final task result
 */
async function waitForCompletion(taskId, pollInterval = 5000) {
  console.log('⏳ Waiting for video generation to complete...\n');
  
  let attempts = 0;
  const maxAttempts = 120; // Maximum 10 minutes (120 * 5 seconds)
  
  while (attempts < maxAttempts) {
    const task = await checkTaskStatus(taskId);
    
    console.log(`[${new Date().toLocaleTimeString()}] Status: ${task.status}`);
    
    if (task.status === 'SUCCEEDED') {
      console.log('\n🎉 Video generation completed successfully!');
      if (task.output && task.output.video) {
        console.log(`📹 Video URL: ${task.output.video}`);
      }
      if (task.output && task.output.thumbnail) {
        console.log(`🖼️  Thumbnail URL: ${task.output.thumbnail}`);
      }
      return task;
    } else if (task.status === 'FAILED') {
      console.error('\n❌ Video generation failed!');
      if (task.error) {
        console.error(`Error: ${JSON.stringify(task.error)}`);
      }
      throw new Error('Video generation failed');
    } else if (task.status === 'CANCELLED') {
      console.error('\n⚠️  Video generation was cancelled');
      throw new Error('Video generation was cancelled');
    }
    
    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, pollInterval));
    attempts++;
  }
  
  throw new Error('Video generation timed out');
}

/**
 * Main function to generate video from text
 */
async function main() {
  // Example prompt - you can modify this
//   const prompt = process.argv[2] || 'A majestic eagle soaring through mountain clouds at sunset, cinematic lighting';
  const prompt = `| 行 | ラベル | ブロック | 秒数 | 撮影シーン | テキスト |
|----|--------|----------|------|------------|----------|
| 1  | フック① | -        | 2秒  | デスクでスマホを見る | これ気になってたんだよね |
| 2  | フック② | -        | 2秒  | ソファで商品を手に取る | 実際に試してみたら… |
| 3  | ボディ① | ブロック① | 1秒 | キッチンで使ってみる | 思ったより簡単でびっくり |
| 4  | ボディ② | ブロック① | 1秒 | - | ここが一番便利ポイント |
| 5  | ボディ③ | ブロック① | 1秒 | - | しかもデザインが可愛い |
| 6  | ボディ④ | ブロック① | 1秒 | - | 友だちにもおすすめしたくなる |
| 7  | ボディ⑤ | ブロック② | 1秒 | リビングのテーブルに置く | 置くだけで部屋が整う感じ |
| 8  | ボディ⑥ | ブロック② | 1秒 | - | 収納もラクラクで助かる |
| 9  | ボディ⑦ | ブロック② | 1秒 | - | 忙しい朝もこれで時短できる |
| 10 | ボディ⑧ | ブロック② | 1秒 | - | 思ってた以上に万能かも |
| 11 | ボディ⑨ | ブロック③ | 1秒 | ベッドルームに移動する | 夜もこのまま落ち着けるし |
| 12 | ボディ⑩ | ブロック③ | 1秒 | - | 生活感出ないのも嬉しい |
| 13 | ボディ⑪ | ブロック③ | 1秒 | - | おうち時間がちょっと特別に |
| 14 | ボディ⑫ | ブロック③ | 1秒 | - | これ一つで変わるのすごい |
| 15 | エンド① | -        | 3秒 | 窓辺で商品を見せる | 気になったらチェックしてね！ |`
  // Optional: Customize generation options
  const options = {
    aspectRatio: '1280:720',    // Options: '1280:720','720:1280','1080:1920','1920:1080'
    duration: 4,               // Duration in seconds (typically 5 seconds)
    watermark: true,            // Set to false to remove watermark (may require subscription)
    // seed: 12345              // Optional: Set seed for reproducible results
  };

  try {
    // Step 1: Create the video generation task
    const taskId = await generateVideo(prompt, options);
    
    // Step 2: Wait for completion
    const result = await waitForCompletion(taskId);
    
    console.log('\n✨ Done!');
    return result;
  } catch (error) {
    console.error('\n💥 Fatal error:', error.message);
    process.exit(1);
  }
}

// Run the main function
main();

