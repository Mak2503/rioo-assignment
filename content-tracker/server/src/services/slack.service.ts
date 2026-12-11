export class SlackDeliveryError extends Error {
  constructor(message: string, public readonly uncertain: boolean) {
    super(message);
  }
}

export async function sendSlackMessage(webhook: string, text: string) {
  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, mrkdwn: false, unfurl_links: false, unfurl_media: false }),
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });

    if (response.status === 200 && (await response.text()).trim() === "ok") return;

    await response.body?.cancel().catch(() => {});
    const rejected = response.status >= 400 && response.status < 500;
    throw new SlackDeliveryError(`Slack responded with HTTP ${response.status}`, !rejected);
  } catch (error) {
    if (error instanceof SlackDeliveryError) throw error;
    throw new SlackDeliveryError("Slack delivery could not be confirmed", true);
  }
}
