
import { cookies } from "next/headers";
import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "crypto";

const COOKIE_NAME = "admin_session";

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is not configured");
  }

  return secret;
}

export function createAdminSessionToken() {
  const token = randomBytes(32).toString("hex");

  const signature = createHmac("sha256", getSecret())
    .update(token)
    .digest("hex");

  return `${token}.${signature}`;
}

export function verifyAdminSessionToken(session: string) {
  try {
    const [token, signature] = session.split(".");

    if (
      !token ||
      !signature ||
      !/^[a-f0-9]{64}$/.test(token) ||
      !/^[a-f0-9]{64}$/.test(signature)
    ) {
      return false;
    }

    const expectedSignature = createHmac("sha256", getSecret())
      .update(token)
      .digest("hex");

    return timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expectedSignature, "hex")
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME)?.value;

  return session ? verifyAdminSessionToken(session) : false;
}
