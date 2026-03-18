import Redis from "ioredis";

let _redis: Redis | null = null;

export function getRedis(): Redis {
  if (_redis) return _redis;

  _redis = new Redis({
    host: process.env.REDIS_HOST ?? "marketizo_redis",
    port: Number(process.env.REDIS_PORT ?? 6379),
    password: process.env.REDIS_PASSWORD ?? "",
    maxRetriesPerRequest: 3,
  });

  return _redis;
}

/**
 * Push a message to a conversation list in Redis.
 * Key format: "veronika-biondi {phone}"
 */
export async function pushMessage(
  clientSlug: string,
  phone: string,
  message: RedisMessage
): Promise<void> {
  const redis = getRedis();
  const key = `${clientSlug} ${phone}`;
  await redis.lpush(key, JSON.stringify(message));
}

export interface RedisMessage {
  type: "human" | "ai";
  data: {
    content: string;
    tool_calls?: never[];
    invalid_tool_calls?: never[];
    additional_kwargs: Record<string, never>;
    response_metadata: Record<string, never>;
  };
}
