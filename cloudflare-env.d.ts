declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    STREAMING_AVAILABILITY_API_KEY?: string;
  }
}
