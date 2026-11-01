"use server";

import { revalidatePath } from "next/cache";
import { serverApi } from "../../../lib/server-api";

export async function approvePlanAction(previousState, formData) {
  const planId = String(formData.get("planId") || "").trim();

  if (!planId) {
    return {
      success: false,
      message: "Weekly Plan ID tidak ditemukan.",
    };
  }

  try {
    const response = await serverApi(
      `/weekly-plans/${encodeURIComponent(planId)}/approve`,
      { method: "PATCH" }
    );

    revalidatePath("/ai-plan-reviewer");

    return {
      success: true,
      message: response?.message || "Plan berhasil di-approve.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Gagal menyetujui plan.",
    };
  }
}

export async function overridePlanAction(previousState, formData) {
  const planId = String(formData.get("planId") || "").trim();
  const evalMessage = String(formData.get("evalMessage") || "").trim();
  const rawResponse = String(formData.get("aiRawResponse") || "").trim();

  if (!planId) {
    return {
      success: false,
      message: "Weekly Plan ID tidak ditemukan.",
    };
  }

  if (!evalMessage && !rawResponse) {
    return {
      success: false,
      message: "Isi evaluasi atau perubahan AI response terlebih dahulu.",
    };
  }

  const updates = {
    evalMessage,
  };

  if (rawResponse) {
    try {
      updates.aiRawResponse = JSON.parse(rawResponse);
    } catch {
      return {
        success: false,
        message: "Format AI Response harus berupa JSON yang valid.",
      };
    }
  }

  try {
    const response = await serverApi(
      `/weekly-plans/${encodeURIComponent(planId)}/override`,
      {
        method: "PUT",
        body: updates,
      }
    );

    revalidatePath("/ai-plan-reviewer");

    return {
      success: true,
      message: response?.message || "Plan berhasil di-override.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Gagal melakukan override plan.",
    };
  }
}