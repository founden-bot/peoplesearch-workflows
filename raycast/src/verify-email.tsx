import {
  Action,
  ActionPanel,
  Detail,
  Form,
  getPreferenceValues,
  open,
  openExtensionPreferences,
  showToast,
  Toast,
} from "@raycast/api";
import { useState } from "react";
import { verifyEmail } from "./api";

interface Preferences {
  apiKey: string;
}

export default function VerifyEmailCommand() {
  const { apiKey } = getPreferenceValues<Preferences>();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    email: string;
    deliverable: boolean;
    status: string;
    balance?: number | null;
  } | null>(null);

  async function onSubmit(values: { email: string }) {
    const email = values.email.trim();
    if (!email || !email.includes("@")) {
      await showToast({ style: Toast.Style.Failure, title: "Enter a valid email address" });
      return;
    }
    setLoading(true);
    const toast = await showToast({ style: Toast.Style.Animated, title: "Checking live mail server..." });
    const res = await verifyEmail(apiKey, email);
    setLoading(false);

    if (!res.ok) {
      toast.style = Toast.Style.Failure;
      toast.title = res.code === "out_of_credits" ? "Out of credits" : "Verification failed";
      toast.message = res.message;
      if (res.code === "out_of_credits" && res.refillUrl) {
        toast.primaryAction = { title: "Top Up Credits", onAction: () => open(res.refillUrl!) };
      } else if (res.code === "unauthorized") {
        await openExtensionPreferences();
      }
      return;
    }

    setResult({ email, deliverable: res.data.deliverable, status: res.data.status, balance: res.balance });
    toast.style = Toast.Style.Success;
    toast.title = res.data.deliverable ? "Deliverable" : `Status: ${res.data.status}`;
  }

  if (result) {
    const md = `# ${result.deliverable ? "Deliverable" : "Not Confirmed Deliverable"}\n\n**Address:** \`${result.email}\`  \n**Status:** \`${result.status}\`${typeof result.balance === "number" ? `\n\n_Credits remaining: ${result.balance}_` : ""}`;
    return (
      <Detail
        markdown={md}
        actions={
          <ActionPanel>
            <Action.CopyToClipboard title="Copy Email Address" content={result.email} />
            <Action title="Verify Another Email" onAction={() => setResult(null)} />
          </ActionPanel>
        }
      />
    );
  }

  return (
    <Form
      isLoading={loading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Verify Email" onSubmit={onSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="email" title="Email Address" placeholder="jordan@acme.com" />
      <Form.Description text="1 credit per live mail-server check." />
    </Form>
  );
}
