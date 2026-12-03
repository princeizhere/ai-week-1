// small helpers for reading the agent's message list

export function getText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text.trim()) return message.text.trim();
  if (typeof message.content === "string") return message.content.trim();
  if (Array.isArray(message.content)) {
    return message.content
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("")
      .trim();
  }
  return "";
}

// print which tools the agent called, so we can prove the search really happened
export function logToolCalls(messages) {
  let count = 0;
  for (const msg of messages) {
    for (const call of msg.tool_calls || []) {
      count++;
      console.log(`[tool call] ${call.name}`, JSON.stringify(call.args));
    }
    if (msg.type === "tool" || msg._getType?.() === "tool") {
      const size = typeof msg.content === "string" ? msg.content.length : JSON.stringify(msg.content).length;
      console.log(`[tool result] ${msg.name} -> ${size} chars`);
    }
  }
  console.log(`[agent] finished with ${count} tool call(s), ${messages.length} messages in total`);
}
