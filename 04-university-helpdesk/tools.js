import { tool } from "langchain";
import { z } from "zod";
import { universityInformation } from "./data.js";

export const availableTopics = universityInformation.map((item) => item.topic);

// plain JS lookup, no AI here
export function findUniversityInformation(topic) {
  const wanted = String(topic).trim().toLowerCase();

  // exact match first, then allow small differences like "exam" vs "examination" or "fee" vs "fees"
  let match = universityInformation.find((item) => item.topic === wanted);
  if (!match && wanted.length >= 3) {
    match = universityInformation.find(
      (item) => item.topic.startsWith(wanted) || wanted.startsWith(item.topic)
    );
  }

  if (!match) {
    return {
      found: false,
      topic: wanted,
      message: `No university information found for "${wanted}". Available topics: ${availableTopics.join(", ")}.`,
    };
  }
  return { found: true, topic: match.topic, information: match.information };
}

export const getUniversityInformation = tool(
  async ({ topic }) => {
    const result = findUniversityInformation(topic);
    console.log(`[tool executed] get_university_information(topic="${topic}") -> found: ${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Looks up official university policy and dates for ONE topic. " +
      `Known topics: ${availableTopics.join(", ")}. ` +
      "Call it once per topic if the question is about more than one topic.",
    schema: z.object({
      topic: z
        .string()
        .min(1)
        .describe(`A single topic keyword, for example one of: ${availableTopics.join(", ")}`),
    }),
  }
);
