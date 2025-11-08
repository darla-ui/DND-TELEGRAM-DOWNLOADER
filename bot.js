// Import the tools we need
const { Telegraf } = require('telegraf'); // This controls the Telegram bot
const axios = require('axios');            // This helps us talk to the TikTok API
const fs = require('fs');                 // Lets us work with files
const https = require('https');           // Needed to download the video

// === PUT YOUR BOT TOKEN BELOW ===
// Example: const bot = new Telegraf("1234567890:ABCdefGHI...");
const bot = new Telegraf("8309749842:AAFdwFGELfSXA7YlHRosbQ3-Ai-2sPf8Qis");

// When the bot starts (/start command)
  bot.start((ctx) => {
  const welcomeMessage = `
✨ *Welcome to DND TikTok Downloader!* ✨

🎥 Here, you can instantly download any TikTok video — no watermark, no stress!

💡 *Available Command:*
➡️ \`/tiktok <tiktok_url>\`

🛠️ *How to Use:*
1️⃣ Copy your TikTok video link  
2️⃣ Send it like this ⤵️  
\`/tiktok https://www.tiktok.com/@user/video/1234567890\`

💖 *Thanks for choosing DND Tech!*  
We make downloading *fun, fast, and fabulous!* 😎
`;

  ctx.reply(welcomeMessage, { parse_mode: "Markdown" });
  console.log("👋 Someone used /start");
});

// When someone sends /tiktok <url>
bot.command("tiktok", async (ctx) => {
  try {
    console.log("✅ /tiktok command received!");

    // Split the user message to get the link part
    const parts = ctx.message.text.split(" ");
    const tiktokUrl = parts[1]; // the TikTok link

    // If no link is given
    if (!tiktokUrl) {
      await ctx.reply("⚠️ Please send a TikTok link.\nExample:\n/tiktok https://www.tiktok.com/...");
      return;
    }

    console.log("📥 Fetching TikTok data for:", tiktokUrl);

    // Ask the API for video info
    const response = await axios.get(`https://a-y-a-n-o-k-o-j-i-dnd-api.hf.space/dl/tiktok?url=${tiktokUrl}`);

    const data = response.data;

    // Check if we got the video link
    if (!data.download_url) {
      await ctx.reply("❌ Sorry, I couldn't find the video. Please check the link and try again.");
      console.log("No download_url found in API response.");
      return;
    }
    console.log(response.data);
    const videoUrl = data.download_url;
    const title = data.video_info.title;
    const description = data.video_info.description;
    const channelName = data.channel_info?.channel_name || "Unknown channel";
    const channelUrl = data.channel_info?.channel_url || "No channel link";

    console.log("✅ Got video URL:", videoUrl);

    // Create caption text
    const caption = 
`📌 *Title:* ${title || "No title available"}  
📝 *Description:* ${description || "No description"}  
🎥 *Channel:* ${channelName || "Unknown"}  

━━━━━━━━━━━━━━━  
🩵 *Powered by DND Tech*  
🌐 Making downloads magical ✨`;

    await ctx.reply("⏳ Downloading video... please wait a moment.");

    // Download the video and send it to Telegram
    const videoPath = "tiktok_video.mp4";
    const writer = fs.createWriteStream(videoPath);

    const download = await axios({
      url: videoUrl,
      method: "GET",
      responseType: "stream",
    });

    // Save the video file
    download.data.pipe(writer);

    // Wait until it finishes
    await new Promise((resolve, reject) => {
      writer.on("finish", resolve);
      writer.on("error", reject);
    });

    console.log("🎉 Video downloaded! Sending to Telegram...");

    // Send video to user with caption
    await ctx.replyWithVideo(
      { source: videoPath },
      { caption: caption, parse_mode: "Markdown" }
    );

    console.log("✅ Video sent successfully!");

    // Delete the video file after sending (to save space)
    fs.unlinkSync(videoPath);
    console.log("🧹 Cleaned up downloaded file.");
  } catch (error) {
    console.error("❌ Error:", error.message);
    await ctx.reply("⚠️ Oops! Something went wrong. Please try again later.");
  }
});

// Start the bot
bot.launch();
console.log("🤖 Bot is running...");
