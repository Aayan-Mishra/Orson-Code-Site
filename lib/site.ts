export const SITE = "https://orson.aayanmishra.com";
/** How each system installs it, where the command goes, and what it needs. */
export const SYSTEMS = {
  mac: { name: "macOS", where: "Terminal", command: "curl -fsSL https://orson.aayanmishra.com/install.sh | bash", script: "/install.sh", needs: "For Macs with Apple silicon, macOS 12 or newer.", paste: "Now paste it into Terminal and press return." },
  linux: { name: "Linux", where: "Terminal", command: "curl -fsSL https://orson.aayanmishra.com/install.sh | bash", script: "/install.sh", needs: "For Ubuntu 22.04, Debian 12, Fedora, Arch and newer.", paste: "Now paste it into a terminal and press Enter." },
  windows: { name: "Windows", where: "PowerShell", command: "irm https://orson.aayanmishra.com/install.ps1 | iex", script: "/install.ps1", needs: "For 64-bit Windows 10 and 11.", paste: "Now paste it into PowerShell and press Enter." },
} as const;
export type System = keyof typeof SYSTEMS;
