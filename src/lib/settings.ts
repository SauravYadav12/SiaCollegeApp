import { SettingModel } from "./models";
import type { Settings } from "./types";

export async function getSettings(): Promise<Settings> {
  const doc = await SettingModel.findOne({ key: "site" }).lean();
  return { showFees: doc?.showFees ?? true };
}

export async function updateSettings(input: Settings): Promise<Settings> {
  const doc = await SettingModel.findOneAndUpdate({ key: "site" }, { $set: input }, { upsert: true, new: true }).lean();
  return { showFees: doc.showFees ?? true };
}
