import "server-only";
import { getBy, insert } from "./db";
import { str, isEmail } from "./http";
import { newToken } from "./payments";

export async function draftDonation(b: any, method: string, status: string) {
  const amount = Math.round(Number(b.amount));
  const name = str(b.name, 120), email = str(b.email, 200), phone = str(b.phone, 20);
  if (!name || !isEmail(email) || !/^[0-9+\s-]{10,15}$/.test(phone)) throw new Error("Please provide name, valid email and mobile number");
  const pan = str(b.pan, 10).toUpperCase();
  if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) throw new Error("Invalid PAN format");
  const cause = b.cause ? await getBy("campaigns", "slug", str(b.cause, 200)) : null;
  return insert("donations", {
    name, email, phone, pan, amount, address: str(b.address, 500), message: str(b.message, 1000), anonymous: !!b.anonymous, showOnWall: b.showOnWall !== false && b.showOnWall !== "false", wallApproved: false,
    campaignId: cause?.id ?? null, campaignTitle: cause?.title || "General Fund", method, status, utr: str(b.utr, 60), token: newToken(),
  });
}
