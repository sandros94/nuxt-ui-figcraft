// git log -z --format=%H%x00%s%x00%b separates fields without parsing commit text as commands.
export function readChanges(log, product) {
  const fields = log.split("\0");
  const changes = [];
  for (let i = 0; i + 2 < fields.length; i += 3) {
    const [hash, message, body] = fields.slice(i, i + 3);
    const match = /^(feat|fix|perf|revert)\((library|plugin)\)(!)?: (.+)$/.exec(message);
    if (!match || match[2] !== product) continue;
    const [, type, scope, breaking, description] = match;
    changes.push({
      hash,
      shortHash: hash.slice(0, 10),
      message,
      type,
      scope,
      description,
      isBreaking: Boolean(breaking) || /^BREAKING[ -]CHANGE:/m.test(body),
      references: [],
      revert: body.match(/^This reverts commit ([a-f0-9]+)/m)?.[1],
    });
  }
  return changes;
}

export function releaseAction({ initial, requested, tagged, merged }) {
  if (initial) return requested ? "publish" : "wait";
  if (requested) return "wait";
  if (tagged) return "plan";
  return merged ? "publish" : "wait";
}
