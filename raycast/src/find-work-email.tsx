import {
  Action,
  ActionPanel,
  Clipboard,
  Detail,
  Form,
  getPreferenceValues,
  open,
  openExtensionPreferences,
  showToast,
  Toast,
} from "@raycast/api";
import { useState } from "react";
import { findWorkEmail } from "./api";

interface Preferences {
  apiKey: string;
}

export default function FindWorkEmailCommand() {
  const { apiKey } = getPreferenceValues<Preferences>();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    name: string;
    company: string;
    found: boolean;
    email?: string;
    certainty?: string;
    linkedinUrl?: string;
    miss?: string;
    balance?: number | null;
  } | null>(null);

  async function onSubmit(values: { firstname: string; lastname: string; company: string }) {
    const firstname = values.firstname.trim();
    const lastname = values.lastname.trim();
    const domainOrCompany = values.company.trim();
    if (!firstname || !lastname || !domainOrCompany) {
      await showToast({ style: Toast.Style.Failure, title: "All fields are required" });
      return;
    }
    setLoading(true);
    const toast = await showToast({ style: Toast.Style.Animated, title: "Looking up verified work email..." });
    const res = await findWorkEmail(apiKey, { firstname, lastname, domainOrCompany });
    setLoading(false);

    if (!res.ok) {
      toast.style = Toast.Style.Failure;
      toast.title = res.code === "out_of_credits" ? "Out of credits" : "Lookup failed";
      toast.message = res.message;
      if (res.code === "out_of_credits" && res.refillUrl) {
        toast.primaryAction = { title: "Top Up Credits", onAction: () => open(res.refillUrl!) };
      } else if (res.code === "unauthorized") {
        await openExtensionPreferences();
      }
      return;
    }

    setResult({
      name: `${firstname} ${lastname}`,
      company: domainOrCompany,
      found: res.data.found,
      email: res.data.email,
      certainty: res.data.certainty,
      linkedinUrl: res.data.linkedinUrl,
      miss: res.data.miss,
      balance: res.balance,
    });

    if (res.data.found && res.data.email) {
      await Clipboard.copy(res.data.email);
      toast.style = Toast.Style.Success;
      toast.title = "Copied verified work email";
      toast.message = res.data.email;
    } else {
      toast.style = Toast.Style.Success;
      toast.title = "No verified email found";
      toast.message = "Credits were refunded automatically.";
    }
  }

  if (result) {
    const md = result.found && result.email
      ? `# ${result.email}\n\n**Person:** ${result.name}  \n**Company:** ${result.company}  \n**Certainty:** ${result.certainty || "verified"}${result.linkedinUrl ? `  \n**LinkedIn:** ${result.linkedinUrl}` : ""}${typeof result.balance === "number" ? `\n\n_Credits remaining: ${result.balance}_` : ""}`
      : `# No Verified Email Found\n\nNo confirmed work email turned up for **${result.name}** at **${result.company}** (${result.miss || "no_email"}). Your credits were refunded automatically.`;

    return (
      <Detail
        markdown={md}
        actions={
          <ActionPanel>
            {result.email && <Action.CopyToClipboard title="Copy Work Email" content={result.email} />}
            {result.linkedinUrl && <Action.OpenInBrowser title="Open LinkedIn Profile" url={result.linkedinUrl} />}
            <Action title="Look Up Another Person" onAction={() => setResult(null)} />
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
          <Action.SubmitForm title="Find Work Email" onSubmit={onSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="firstname" title="First Name" placeholder="Jordan" />
      <Form.TextField id="lastname" title="Last Name" placeholder="Lee" />
      <Form.TextField id="company" title="Company or Domain" placeholder="stripe.com" />
      <Form.Description text="2 credits per verified work email found. Refunded automatically when nothing is found." />
    </Form>
  );
}
