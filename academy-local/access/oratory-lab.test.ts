import { expect, test } from "bun:test";
import { labAction, youtubeEmbed, youtubeId } from "../../src/lib/campus-lab";

const id = "abcdefghijk";

test("accepts standard, short and Shorts YouTube links", () => {
  for (const url of [
    `https://www.youtube.com/watch?v=${id}&t=12`,
    `https://youtu.be/${id}`,
    `https://m.youtube.com/shorts/${id}`,
  ])
    expect(youtubeId(url)).toBe(id);
  expect(youtubeId(`https://youtube.com.example.invalid/watch?v=${id}`)).toBeNull();
  expect(youtubeId(`https://other@example.invalid/shorts/${id}`)).toBeNull();
});

test("embeds the configured fragment without autoplay", () => {
  const url = new URL(youtubeEmbed({ youtube_id: id, start_seconds: 10, end_seconds: 20 }));
  expect(url.hostname).toBe("www.youtube-nocookie.com");
  expect(url.searchParams.get("start")).toBe("10");
  expect(url.searchParams.get("end")).toBe("20");
  expect(url.searchParams.has("autoplay")).toBe(false);
});

test("allows uncategorized drafts but validates publishing and fragment times", () => {
  const video = {
    youtube_id: id,
    title: "Prueba",
    thumbnail: "",
    category_ids: [],
    classification: "mixed",
    description: "",
    observation: "",
    question: "",
    start_seconds: 10,
    end_seconds: 20,
    sort_order: 0,
    featured: false,
    published: false,
  };
  const valid = (input: typeof video) =>
    labAction.safeParse({ action: "video", video: input }).success;
  expect(valid(video)).toBe(true);
  expect(valid({ ...video, end_seconds: 10 })).toBe(false);
  expect(valid({ ...video, published: true })).toBe(false);
  expect(labAction.safeParse({ action: "bulk", videos: [video] }).success).toBe(true);
});
