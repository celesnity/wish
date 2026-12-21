export function readCard() {
    if (typeof document === "undefined")
        return undefined;
    const el = document.getElementById("wish-card");
    if (!el?.textContent)
        return undefined;
    try {
        return JSON.parse(el.textContent);
    }
    catch {
        return undefined;
    }
}
