"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  approvePlanAction,
  overridePlanAction,
} from "./actions";

function SubmitButton({ children, variant = "primary" }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`button ${
        variant === "primary" ? "button-primary" : "button-secondary"
      }`}
      style={{
        opacity: pending ? 0.6 : 1,
        cursor: pending ? "not-allowed" : "pointer",
      }}
    >
      {pending ? "Memproses..." : children}
    </button>
  );
}

function ActionMessage({ state }) {
  if (!state?.message) return null;

  return (
    <p
      role="status"
      style={{
        marginTop: 10,
        fontSize: 13,
        color: state.success ? "#34D399" : "#F87171",
      }}
    >
      {state.message}
    </p>
  );
}

export function ApprovePlanForm({ planId }) {
  const [state, formAction] = useActionState(
    approvePlanAction,
    null
  );

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="planId" value={planId} />

        <SubmitButton variant="primary">
          Approve Plan
        </SubmitButton>
      </form>

      <ActionMessage state={state} />
    </div>
  );
}

export function OverridePlanForm({ plan }) {
  const [state, formAction] = useActionState(
    overridePlanAction,
    null
  );

  const initialResponse =
    plan.aiRawResponse ?? plan.ai_raw_response ?? {};

  let formattedResponse = "";

  try {
    const parsed =
      typeof initialResponse === "string"
        ? JSON.parse(initialResponse)
        : initialResponse;

    formattedResponse = JSON.stringify(parsed, null, 2);
  } catch {
    formattedResponse = String(initialResponse);
  }

  return (
    <details style={{ marginTop: 16 }}>
      <summary
        style={{
          cursor: "pointer",
          color: "#12E6DF",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        Edit / Override Plan
      </summary>

      <form action={formAction} style={{ marginTop: 16 }}>
        <input
          type="hidden"
          name="planId"
          value={plan.id}
        />

        <div className="auth-field">
          <label htmlFor={`evaluation-${plan.id}`}>
            Coach Evaluation
          </label>

          <textarea
            id={`evaluation-${plan.id}`}
            name="evalMessage"
            defaultValue={
              plan.evalMessage ?? plan.eval_message ?? ""
            }
            rows={4}
            placeholder="Masukkan catatan evaluasi..."
            style={{
              width: "100%",
              marginTop: 8,
              padding: 12,
              borderRadius: 8,
              background: "#202324",
              color: "white",
              border: "1px solid #454849",
              resize: "vertical",
            }}
          />
        </div>

        <div className="auth-field" style={{ marginTop: 16 }}>
          <label htmlFor={`response-${plan.id}`}>
            AI Raw Response (JSON)
          </label>

          <textarea
            id={`response-${plan.id}`}
            name="aiRawResponse"
            defaultValue={formattedResponse}
            rows={8}
            placeholder="Masukkan JSON plan..."
            spellCheck={false}
            style={{
              width: "100%",
              marginTop: 8,
              padding: 12,
              borderRadius: 8,
              background: "#202324",
              color: "white",
              border: "1px solid #454849",
              fontFamily: "monospace",
              fontSize: 12,
              resize: "vertical",
            }}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <SubmitButton variant="secondary">
            Save Override
          </SubmitButton>
        </div>

        <ActionMessage state={state} />
      </form>
    </details>
  );
}