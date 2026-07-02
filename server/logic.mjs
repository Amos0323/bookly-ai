export const AVAILABLE_SLOTS = ["13:00", "14:30", "15:30", "16:30"];

export function detectRequestedSlot(message = "") {
  const normalized = message.toLowerCase().replace(/\./g, ":");
  return AVAILABLE_SLOTS.find((slot) => {
    const hour = String(Number(slot.slice(0, 2)));
    return normalized.includes(slot) || normalized.includes(`${hour}:30`) || normalized.includes(`${hour}pm`);
  }) ?? null;
}

export function buildFallbackReply(message = "") {
  const slot = detectRequestedSlot(message);
  if (slot) {
    return {
      reply: `Perfect — ${slot} is available. I have reserved it for you. Please confirm your name and mobile number to complete the booking.`,
      requestedSlot: slot,
      intent: "book"
    };
  }

  if (/cancel|reschedule/i.test(message)) {
    return {
      reply: "I can help with that. Please share your current booking date and the new day or time you prefer.",
      requestedSlot: null,
      intent: "change"
    };
  }

  return {
    reply: `I can help you book for Friday afternoon. The available times are ${AVAILABLE_SLOTS.join(", ")}. Which time works best?`,
    requestedSlot: null,
    intent: "availability"
  };
}
