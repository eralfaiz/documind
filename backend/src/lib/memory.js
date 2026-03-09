import { HumanMessage, AIMessage } from "@langchain/core/messages";

// Keeps only last k messages (default 6 = 3 exchanges)
// Controls token spend by not passing full history every time
export const formatHistory = (history, k = 6) => {
  const windowed = history.slice(-k);
  return windowed.map((msg) =>
    msg.role === "human"
      ? new HumanMessage(msg.content)
      : new AIMessage(msg.content)
  );
};
