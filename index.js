require('dotenv').config();
const express = require('express');
const { Client, GatewayIntentBits } = require('discord.js');
const fetch = require('node-fetch');

// === EXPRESS SETUP ===
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('✅ LumaScript bot is alive!');
});

app.listen(port, () => {
  console.log(`🌐 Express server running on port ${port}`);
});

// === SELF-PING (prevents Render sleep) ===
setInterval(() => {
  const url = `https://${process.env.RENDER_EXTERNAL_URL || 'your-app-name.onrender.com'}`;
  fetch(url)
    .then(() => console.log('🔁 Self-ping successful'))
    .catch(err => console.error('❌ Self-ping failed:', err.message));
}, 5 * 60 * 1000); // every 5 minutes

// === DISCORD BOT SETUP ===
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
});

const CHANNEL_ID = process.env.CHANNEL_ID;
const ALLOWED_WORD = "DONE!";

client.once('ready', () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== CHANNEL_ID) return;

  if (message.content.trim() !== ALLOWED_WORD) {
    try {
      await message.delete();
      const warning = await message.channel.send(`${message.author}, only "DONE!" is allowed here!`);
      setTimeout(() => warning.delete().catch(() => {}), 3000);
    } catch (err) {
      console.error("Error deleting message:", err);
    }
  }
});

client.login(process.env.TOKEN);