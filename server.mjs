import express from "express";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

let history = [];
let queryCount = 0;
const DAILY_LIMIT = 30;

const HTML = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PierAI</title>
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
<div class="flex flex-col h-screen">
<header class="bg-slate-800/60 border-b border-indigo-500/30 p-4">
<h1 class="text-2xl font-bold text-white">PierAI</h1>
<p class="text-indigo-300 italic text-sm">
Nata dall'intelligenza artificiale, progettata per l'intelligenza umana
</p>
</header>
<main id="messages" class="flex-1 overflow-y-auto p-4 space-y-4"></main>
<footer class="bg-slate-800/60 border-t border-indigo-500/30 p-4">
<div class="flex gap-2">
<input id="input" class="flex-1 bg-slate-700 text-white p-3 rounded-xl"
placeholder="Scrivi la tua domanda..." />
<button onclick="sendMessage()"
class="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold">
Invia
</button>
</div>
<p id="counter" class="text-indigo-300 text-xs mt-2"></p>
</footer>
</div>
<script>
async function sendMessage() {
const input = document.getElementById("input");
const text = input.value.trim();
if (!text) return;
add("user", text);
input.value = "";
add("assistant", "PierAI sta pensando...");
const res = await fetch("/chat", {
method: "POST",
headers: {"Content-Type": "application/json"},
body: JSON.stringify({message: text})
});
const data = await res.json();
document.getElementById("messages").lastChild.remove();
add("assistant", data.reply);
document.getElementById("counter").innerText =
data.count + "/30 messaggi oggi";
}
function add(role, text) {
const div = document.createElement("div");
div.className = role === "user" ? "text-right" : "text-left";
div.innerHTML = '<div class="inline-block max-w-xl p-4 rounded-2xl ' +
(role === "user"
? 'bg-indigo-600 text-white'
: 'bg-slate-800 text-slate-100 border border-indigo-500/30') +
'">' + text + '</div>';
document.getElementById("messages").appendChild(div);
}
</script>
</body>
</html>`;

app.get("/", (_, res) => res.send(HTML));

app.post("/chat", async (req, res) => {
  if (queryCount >= DAILY_LIMIT) {
    return res.json({
      reply: "Limite giornaliero raggiunto.",
      count: queryCount
    });
  }

  queryCount++;

  history.push({
    role: "user",
    content: req.body.message
  });

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: history
  });

  const reply = completion.choices[0].message.content;

  history.push({
    role: "assistant",
    content: reply
  });

  res.json({ reply, count: queryCount });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () =>
  console.log("PierAI attivo sulla porta " + PORT)
);

