"use server";

import { revalidatePath } from "next/cache";
import { serverApi } from "../../../lib/server-api";

function actionError(error, fallback) {
  return {
    success: false,
    message: error.message || fallback,
  };
}

export async function generatePlanAction(previousState, formData) {
  const clientId = String(formData.get("clientId") || "").trim();
  const weekStart = String(formData.get("weekStart") || "").trim();
  const publishMode = String(formData.get("publishMode") || "auto").trim();
  const notes = String(formData.get("notes") || "").trim();

  if (!clientId) {
    return { success: false, message: "Pilih klien terlebih dahulu." };
  }

  try {
    const response = await serverApi("/ai/weekly-plans/generate", {
      method: "POST",
      body: {
        clientId,
        publishMode,
        ...(weekStart ? { weekStart } : {}),
        ...(notes ? { notes } : {}),
      },
    });

    revalidatePath("/ai-plan-reviewer");

    const plan = response?.data?.plan;
    const autoPublished = Boolean(response?.data?.autoPublished);
    return {
      success: true,
      message: autoPublished
        ? `Plan week ${plan?.week_number ?? ""} berhasil dibuat dan langsung dipublish ke klien.`
        : `Plan week ${plan?.week_number ?? ""} berhasil dibuat dan dijadwalkan publish Senin 06:00.`,
    };
  } catch (error) {
    return actionError(error, "Gagal membuat plan dengan AI.");
  }
}

export async function publishPlanAction(previousState, formData) {
  const planId = String(formData.get("planId") || "").trim();

  if (!planId) {
    return { success: false, message: "Weekly Plan ID tidak ditemukan." };
  }

  try {
    const response = await serverApi(
      `/weekly-plans/${encodeURIComponent(planId)}/publish`,
      { method: "POST" }
    );

    revalidatePath("/ai-plan-reviewer");

    return {
      success: true,
      message: response?.message || "Plan berhasil dipublish.",
    };
  } catch (error) {
    return actionError(error, "Gagal publish plan.");
  }
}

export async function lockPlanAction(previousState, formData) {
  const planId = String(formData.get("planId") || "").trim();

  if (!planId) {
    return { success: false, message: "Weekly Plan ID tidak ditemukan." };
  }

  try {
    const response = await serverApi(
      `/weekly-plans/${encodeURIComponent(planId)}/lock`,
      { method: "POST" }
    );

    revalidatePath("/ai-plan-reviewer");

    return {
      success: true,
      message: response?.message || "Plan berhasil dikunci.",
    };
  } catch (error) {
    return actionError(error, "Gagal mengunci plan.");
  }
}

export async function generateReportAction(previousState, formData) {
  const weeklyPlanId = String(formData.get("weeklyPlanId") || "").trim();

  if (!weeklyPlanId) {
    return { success: false, message: "Weekly Plan ID tidak ditemukan." };
  }

  try {
    const response = await serverApi("/weekly-reports/generate", {
      method: "POST",
      body: { weeklyPlanId },
    });

    revalidatePath("/ai-plan-reviewer");

    return {
      success: true,
      message: response?.message || "Laporan mingguan berhasil dibuat.",
    };
  } catch (error) {
    return actionError(error, "Gagal membuat laporan mingguan.");
  }
}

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