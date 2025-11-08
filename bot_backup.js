const { Telegraf } = require('telegraf');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Replace with your Telegram bot token
const bot = new Telegraf('8309749842:AAFdwFGELfSXA7YlHRosbQ3-Ai-2sPf8Qis');

// This is a placeholder for your TikTok API call
// Replace this with your actual function that returns TikTok data
async function fetchTikTokAPI(url) {
  // Example mock response
  return {
    download_url: 'https://example.com/video.mp4', // direct video URL
    title: 'Example Video Title',
    description: 'Example Video Description',
    channel_info: {
      channel_name: 'Example Channel',
      channel_url: 'https://tiktok.com/@example',
    },
  };
}

// Handle messages
bot.on('text', async (ctx) => {
  const tiktokUrl = ctx.message.text;

  try {
    // Fetch video data from your TikTok API
    const data = await fetchTikTokAPI(tiktokUrl);

    if (!data.download_url) {
      return ctx.reply('❌ Could not get video. Please make sure the link is valid.');
    }

    // Build caption
    const caption = `👤 Channel: ${data.channel_info.channel_name}\n🎬 Title: ${data.title}\n📝 Description: ${data.description}`;

    // Download the video temporarily
    const response = await axios({
      url: data.download_url,
      method: 'GET',
      responseType: 'stream',
    });

    const filePath = path.join(__dirname, `video_${Date.now()}.mp4`);
    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);

    writer.on('finish', async () => {
      // Send the video with caption
      await ctx.replyWithVideo({ source: filePath }, { caption: caption });

      // Delete the temporary file
      fs.unlinkSync(filePath);
    });

  } catch (err) {
    console.error('Error:', err);
    ctx.reply('⚠️ Something went wrong while downloading the video.');
  }
});

// Start the bot
bot.launch();
console.log('✅ TikTok bot is running...');
