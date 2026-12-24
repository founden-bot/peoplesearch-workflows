import {
  Action,
  ActionPanel,
  Clipboard,
  getPreferenceValues,
  Icon,
  List,
  open,
  openExtensionPreferences,
  showToast,
  Toast,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { revealPerson, searchPeople, type RevealedProfile, type SearchPreview } from "./api";

interface Preferences {
  apiKey: string;
}

export default function SearchPeopleCommand() {
  const { apiKey } = getPreferenceValues<Preferences>();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const [results, setResults] = useState<SearchPreview[]>([]);
  const [revealed, setRevealed] = useState<Record<string, RevealedProfile>>({});

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setResults([]);
      setTotal(null);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await searchPeople(apiKey, trimmed, 15);
      if (!active) return;
      setLoading(false);
      if (!res.ok) {
        await showToast({ style: Toast.Style.Failure, title: "Search failed", message: res.message });
        if (res.code === "unauthorized") await openExtensionPreferences();
        return;
      }
      setTotal(res.data.total);
      setResults(res.data.results);
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [apiKey, query]);

  async function handleReveal(item: SearchPreview) {
    const toast = await showToast({ style: Toast.Style.Animated, title: "Unlocking profile and work email..." });
    const res = await revealPerson(apiKey, item.token || item.key, true);
    if (!res.ok) {
      toast.style = Toast.Style.Failure;
      toast.title = res.code === "out_of_credits" ? "Out of credits" : "Unlock failed";
      toast.message = res.message;
      if (res.code === "out_of_credits" && res.refillUrl) {
        toast.primaryAction = { title: "Top Up Credits", onAction: () => open(res.refillUrl!) };
      } else if (res.code === "unauthorized") {
        await openExtensionPreferences();
      }
      return;
    }
    setRevealed((cur) => ({ ...cur, [item.key]: res.data }));
    if (res.data.email) {
      await Clipboard.copy(res.data.email);
      toast.style = Toast.Style.Success;
      toast.title = "Copied verified work email";
      toast.message = res.data.email;
    } else {
      toast.style = Toast.Style.Success;
      toast.title = "Profile unlocked";
      toast.message = "No work email found (email credit refunded)";
    }
  }

  return (
    <List
      isLoading={loading}
      onSearchTextChange={setQuery}
      searchBarPlaceholder="Describe who you need (e.g. VP Sales at Stripe in London)"
      throttle
    >
      {results.length === 0 ? (
        <List.EmptyView
          icon={Icon.MagnifyingGlass}
          title={query.trim().length < 3 ? "Search B2B People in Plain English" : "No Matching Profiles"}
          description={
            query.trim().length < 3
              ? "Type a role, company, or city. Previewing matches is free; revealing a profile and work email uses up to 2 credits."
              : "Try broadening the role, company, or location."
          }
        />
      ) : (
        <List.Section title={`Matches${total !== null ? ` (${total.toLocaleString()} total)` : ""}`}>
          {results.map((item) => {
            const full = revealed[item.key];
            const displayName = full?.name || item.maskedName;
            const subtitle = [full?.title || item.title, full?.company || item.industry].filter(Boolean).join(" · ");
            return (
              <List.Item
                key={item.key}
                icon={full ? Icon.PersonCircle : Icon.Person}
                title={displayName}
                subtitle={subtitle}
                accessories={[
                  ...(full?.email ? [{ tag: full.email }] : []),
                  ...(full?.location || item.location ? [{ text: full?.location || item.location || "" }] : []),
                ]}
                actions={
                  <ActionPanel>
                    {full ? (
                      <>
                        {full.email && <Action.CopyToClipboard title="Copy Work Email" content={full.email} />}
                        {full.linkedinUrl && <Action.OpenInBrowser title="Open LinkedIn Profile" url={full.linkedinUrl} />}
                        <Action.CopyToClipboard
                          title="Copy Full Contact"
                          content={[full.name, full.title, full.company, full.email, full.linkedinUrl].filter(Boolean).join(" | ")}
                        />
                      </>
                    ) : (
                      <Action title="Unlock Profile & Work Email" icon={Icon.Key} onAction={() => handleReveal(item)} />
                    )}
                    <Action.OpenInBrowser title="Open PeopleSearch.im" url="https://peoplesearch.im" />
                  </ActionPanel>
                }
              />
            );
          })}
        </List.Section>
      )}
    </List>
  );
}
